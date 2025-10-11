import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { calculateGreenRatio } from '@/lib/supabase-parks';

// Haversine distance calculation
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Fetch walking directions from Naver Maps API
async function fetchNaverDirections(start: { lat: number; lng: number }, end: { lat: number; lng: number }) {
  const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;
  const clientSecret = process.env.NAVER_MAP_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Naver Maps API credentials not configured');
  }

  try {
    // Naver Maps Directions API v1 (Walking - 도보)
    const response = await axios.get('https://naveropenapi.apigw.ntruss.com/map-direction-15/v1/walking', {
      params: {
        start: `${start.lng},${start.lat}`,
        goal: `${end.lng},${end.lat}`,
        option: 'tracomfort', // Comfortable walking route (이면도로 우선)
      },
      headers: {
        'X-NCP-APIGW-API-KEY-ID': clientId,
        'X-NCP-APIGW-API-KEY': clientSecret,
      },
    });

    if (response.data.code === 0 && response.data.route && response.data.route.tracomfort) {
      const route = response.data.route.tracomfort[0];

      // Extract path coordinates from route
      const path: number[][] = [];
      route.path.forEach((coord: number[]) => {
        path.push([coord[0], coord[1]]); // [lng, lat]
      });

      return {
        path,
        distance_m: route.summary.distance,
        duration_ms: route.summary.duration,
      };
    }
  } catch (error: unknown) {
    const err = error as { response?: { data?: unknown }; message?: string };
    console.error('Naver Directions API error:', err.response?.data || err.message);
  }

  return null;
}

// V2.0: 에코 경로는 표준 경로와 동일한 도보 경로를 사용
// (향후 V3.0에서 A* 알고리즘으로 실제 이면도로/공원 경로 탐색 예정)
function getEcoRoutePath(standardPath: number[][]): number[][] {
  // 현재는 표준 도보 경로를 그대로 사용
  // 메트릭(시간/거리)은 차량 회피 및 녹지 선호를 가정하여 약간 증가
  return standardPath;
}

// Mock path generation (fallback when API fails)
function generateMockPath(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  variation: number = 0
): number[][] {
  const steps = 15;
  const path: number[][] = [];

  for (let i = 0; i <= steps; i++) {
    const ratio = i / steps;
    let lat = startLat + (endLat - startLat) * ratio;
    let lng = startLng + (endLng - startLng) * ratio;

    if (variation > 0 && i > 0 && i < steps) {
      lat += (Math.random() - 0.5) * variation * 0.01;
      lng += (Math.random() - 0.5) * variation * 0.01;
    }

    path.push([lng, lat]);
  }

  return path;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { start, end } = body;

    if (!start || !end || !start.lat || !start.lng || !end.lat || !end.lng) {
      return NextResponse.json(
        { error: 'Invalid start or end location' },
        { status: 400 }
      );
    }

    // Fetch real-time air quality data (for clear_air route calculations)
    let airQualityData = null;
    try {
      const aqResponse = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3003'}/api/airquality?lat=${start.lat}&lng=${start.lng}`);
      airQualityData = aqResponse.data;
    } catch {
      console.warn('Air quality data unavailable, using defaults');
    }

    // Try to fetch real route from Naver Maps API
    const naverRoute = await fetchNaverDirections(start, end);

    let standardPath: number[][];
    let baseDistance: number;
    let baseTime: number;

    if (naverRoute) {
      // Use real Naver Maps route
      standardPath = naverRoute.path;
      baseDistance = naverRoute.distance_m / 1000; // Convert to km
      baseTime = naverRoute.duration_ms / 60000; // Convert to minutes

      // V2.0: 에코 경로는 동일한 도보 경로 사용 (메트릭만 조정)
      const clearAirPath = getEcoRoutePath(standardPath);
      const greenPath = getEcoRoutePath(standardPath);

      // Calculate PM reduction based on air quality data
      const pmReduction = airQualityData?.pm25 ? Math.min(40, Math.max(20, 50 - airQualityData.pm25 / 2)) : 32;

      // Calculate real green space ratio using Supabase parks data
      let greenRatio = 75; // Default fallback
      let greenRatioSource = 'mock';
      try {
        greenRatio = await calculateGreenRatio(greenPath);
        greenRatioSource = 'supabase_parks';
        console.log(`Calculated green ratio from Supabase: ${greenRatio}%`);
      } catch (error) {
        console.warn('Failed to calculate green ratio from Supabase, using fallback:', error);
      }

      const response = {
        standard: {
          path: {
            type: 'LineString',
            coordinates: standardPath,
          },
          duration_min: Math.round(baseTime),
          distance_km: parseFloat(baseDistance.toFixed(2)),
        },
        clear_air: {
          path: {
            type: 'LineString',
            coordinates: clearAirPath,
          },
          duration_min: Math.round(baseTime), // V2.0: 동일 경로 사용 (시간 동일)
          distance_km: parseFloat(baseDistance.toFixed(2)), // V2.0: 동일 경로 사용 (거리 동일)
          pm_reduction_pct: Math.round(pmReduction),
          air_quality_source: airQualityData?._source || 'unavailable',
        },
        green: {
          path: {
            type: 'LineString',
            coordinates: greenPath,
          },
          duration_min: Math.round(baseTime), // V2.0: 동일 경로 사용 (시간 동일)
          distance_km: parseFloat(baseDistance.toFixed(2)), // V2.0: 동일 경로 사용 (거리 동일)
          green_ratio_pct: greenRatio,
          green_ratio_source: greenRatioSource,
        },
        _source: 'naver_api',
      };

      return NextResponse.json(response);
    } else {
      // Fallback to mock data
      console.warn('Falling back to mock route data');

      baseDistance = calculateDistance(start.lat, start.lng, end.lat, end.lng);
      baseTime = (baseDistance / 5) * 60; // 5 km/h walking speed

      const standardPath = generateMockPath(start.lat, start.lng, end.lat, end.lng);
      const clearAirPath = generateMockPath(start.lat, start.lng, end.lat, end.lng, 2);
      const greenPath = generateMockPath(start.lat, start.lng, end.lat, end.lng, 3);

      const response = {
        standard: {
          path: {
            type: 'LineString',
            coordinates: standardPath,
          },
          duration_min: Math.round(baseTime),
          distance_km: parseFloat(baseDistance.toFixed(2)),
        },
        clear_air: {
          path: {
            type: 'LineString',
            coordinates: clearAirPath,
          },
          duration_min: Math.round(baseTime * 1.05),
          distance_km: parseFloat((baseDistance * 1.05).toFixed(2)),
          pm_reduction_pct: 30,
        },
        green: {
          path: {
            type: 'LineString',
            coordinates: greenPath,
          },
          duration_min: Math.round(baseTime * 1.15),
          distance_km: parseFloat((baseDistance * 1.10).toFixed(2)),
          green_ratio_pct: 75,
        },
        _source: 'mock_fallback',
      };

      return NextResponse.json(response);
    }
  } catch (error) {
    console.error('Error in routes-v2 API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
