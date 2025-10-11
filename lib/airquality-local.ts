/**
 * Local AirKorea data loader
 * Use this when the public API (data.go.kr) is unavailable
 *
 * Data structure expected from Excel:
 * - Station Name (측정소명)
 * - Latitude (위도)
 * - Longitude (경도)
 * - PM2.5 (초미세먼지)
 * - PM10 (미세먼지)
 * - Measurement Time (측정시간)
 */

export interface AirQualityStation {
  stationName: string;
  lat: number;
  lng: number;
  pm25: number;
  pm10: number;
  measurementTime?: string;
}

// Mock Seoul air quality stations data
// Replace this with actual Excel data converted to JSON
export const mockSeoulStations: AirQualityStation[] = [
  {
    stationName: '종로구',
    lat: 37.5720,
    lng: 126.9794,
    pm25: 28,
    pm10: 45,
    measurementTime: '2025-10-11 12:00',
  },
  {
    stationName: '강남구',
    lat: 37.4979,
    lng: 127.0276,
    pm25: 32,
    pm10: 48,
    measurementTime: '2025-10-11 12:00',
  },
  {
    stationName: '서초구',
    lat: 37.4836,
    lng: 127.0327,
    pm25: 30,
    pm10: 46,
    measurementTime: '2025-10-11 12:00',
  },
  {
    stationName: '송파구',
    lat: 37.5145,
    lng: 127.1059,
    pm25: 35,
    pm10: 52,
    measurementTime: '2025-10-11 12:00',
  },
  {
    stationName: '마포구',
    lat: 37.5663,
    lng: 126.9019,
    pm25: 29,
    pm10: 47,
    measurementTime: '2025-10-11 12:00',
  },
];

/**
 * Find nearest air quality station to a given coordinate
 */
export function findNearestStation(
  lat: number,
  lng: number,
  stations: AirQualityStation[] = mockSeoulStations
): AirQualityStation | null {
  if (stations.length === 0) return null;

  let nearest = stations[0];
  let minDistance = calculateDistance(lat, lng, nearest.lat, nearest.lng);

  for (const station of stations) {
    const distance = calculateDistance(lat, lng, station.lat, station.lng);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = station;
    }
  }

  return nearest;
}

/**
 * Haversine distance calculation
 */
function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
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

/**
 * Load air quality data from local Excel/CSV file
 * Call this function if you have converted Excel data to JSON
 */
export async function loadLocalAirQualityData(
  filePath: string = '/data/airkorea-2025.json'
): Promise<AirQualityStation[]> {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load data from ${filePath}`);
    }
    const data = await response.json();
    return data as AirQualityStation[];
  } catch (error) {
    console.error('Failed to load local air quality data:', error);
    return mockSeoulStations;
  }
}

/**
 * Determine PM2.5 air quality grade
 */
export function getPM25Grade(pm25: number): string {
  if (pm25 <= 15) return 'good';
  if (pm25 <= 35) return 'moderate';
  if (pm25 <= 75) return 'unhealthy';
  return 'very_unhealthy';
}
