import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { findNearestStation, getPM25Grade, mockSeoulStations } from '@/lib/airquality-local';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');

    if (!lat || !lng) {
      return NextResponse.json(
        { error: 'Missing coordinates' },
        { status: 400 }
      );
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    // Try local data first (for when public API is down)
    const nearestStation = findNearestStation(latitude, longitude);

    if (nearestStation) {
      console.log(`Using local air quality data from station: ${nearestStation.stationName}`);
      return NextResponse.json({
        station: nearestStation.stationName,
        pm25: nearestStation.pm25,
        pm10: nearestStation.pm10,
        grade: getPM25Grade(nearestStation.pm25),
        timestamp: nearestStation.measurementTime || new Date().toISOString(),
        _source: 'local_data',
        distance_km: 0, // Could calculate actual distance if needed
      });
    }

    const apiKey = process.env.AIRKOREA_API_KEY;

    if (!apiKey) {
      console.error('AirKorea API key not configured, using fallback');
      // Return mock data if API key is not available
      return NextResponse.json({
        station: 'Mock Station',
        pm25: 28,
        pm10: 45,
        grade: 'good',
        timestamp: new Date().toISOString(),
        _source: 'mock',
      });
    }

    // Call AirKorea API - Get nearest station
    // Note: This is a simplified implementation
    // Real implementation would need to:
    // 1. Find nearest station using coordinates
    // 2. Get real-time air quality data for that station

    const response = await axios.get(
      'http://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getMsrstnAcctoRltmMesureDnsty',
      {
        params: {
          serviceKey: apiKey,
          returnType: 'json',
          numOfRows: 1,
          pageNo: 1,
          stationName: encodeURIComponent('종로구'),
          dataTerm: 'DAILY',
          ver: '1.0',
        },
      }
    );

    if (response.data.response?.body?.items?.[0]) {
      const item = response.data.response.body.items[0];

      return NextResponse.json({
        station: item.stationName,
        pm25: parseInt(item.pm25Value) || 0,
        pm10: parseInt(item.pm10Value) || 0,
        grade: getPM25Grade(parseInt(item.pm25Value)),
        timestamp: item.dataTime,
        _source: 'airkorea_api',
      });
    }

    // Fallback to mock data if API call fails
    return NextResponse.json({
      station: 'Seoul Center',
      pm25: 32,
      pm10: 48,
      grade: 'moderate',
      timestamp: new Date().toISOString(),
      _source: 'mock_fallback',
    });
  } catch (error) {
    console.error('Error in air quality API:', error);

    // Return mock data on error
    return NextResponse.json({
      station: 'Error Fallback',
      pm25: 35,
      pm10: 50,
      grade: 'moderate',
      timestamp: new Date().toISOString(),
      _source: 'error_fallback',
    });
  }
}

// Determine PM2.5 grade according to Korean air quality standards
function getPM25Grade(pm25: number): string {
  if (pm25 <= 15) return 'good';
  if (pm25 <= 35) return 'moderate';
  if (pm25 <= 75) return 'unhealthy';
  return 'very_unhealthy';
}
