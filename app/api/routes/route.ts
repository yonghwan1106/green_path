import { NextRequest, NextResponse } from 'next/server';

// Mock route calculation for prototype
// In production, this would use A* algorithm with real data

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

function generateMockPath(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  variation: number = 0
): number[][] {
  const steps = 10;
  const path: number[][] = [];

  for (let i = 0; i <= steps; i++) {
    const ratio = i / steps;
    let lat = startLat + (endLat - startLat) * ratio;
    let lng = startLng + (endLng - startLng) * ratio;

    // Add variation for non-standard routes
    if (variation > 0 && i > 0 && i < steps) {
      lat += (Math.random() - 0.5) * variation * 0.01;
      lng += (Math.random() - 0.5) * variation * 0.01;
    }

    path.push([lng, lat]); // GeoJSON format: [lng, lat]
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

    const baseDistance = calculateDistance(
      start.lat,
      start.lng,
      end.lat,
      end.lng
    );

    // Average walking speed: 5 km/h
    const baseTime = (baseDistance / 5) * 60; // minutes

    // Generate mock routes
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
        duration_min: Math.round(baseTime * 1.05), // 5% longer
        distance_km: parseFloat((baseDistance * 1.05).toFixed(2)),
        pm_reduction_pct: 30,
      },
      green: {
        path: {
          type: 'LineString',
          coordinates: greenPath,
        },
        duration_min: Math.round(baseTime * 1.15), // 15% longer
        distance_km: parseFloat((baseDistance * 1.10).toFixed(2)),
        green_ratio_pct: 75,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in routes API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
