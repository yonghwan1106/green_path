import { supabase } from './supabase';

export interface Park {
  id: number;
  park_name: string;
  area_sqm: number;
  geom: unknown; // PostGIS geometry (GeoJSON object)
}

/**
 * Get all parks from Supabase
 */
export async function getAllParks(): Promise<Park[]> {
  try {
    const { data, error } = await supabase
      .from('parks_seoul')
      .select('id, park_name, area_sqm, geom');

    if (error) {
      console.error('Error fetching parks:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Failed to fetch parks:', error);
    return [];
  }
}

/**
 * Check if a coordinate point is inside any park
 * Uses PostGIS ST_Contains function
 */
export async function isPointInPark(lat: number, lng: number): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('is_point_in_park', {
      point_lat: lat,
      point_lng: lng,
    });

    if (error) {
      console.error('Error checking point in park:', error);
      return false;
    }

    return data || false;
  } catch (error) {
    console.error('Failed to check point in park:', error);
    return false;
  }
}

/**
 * Get parks near a coordinate (within radius_km)
 */
export async function getNearbyParks(
  lat: number,
  lng: number,
  radius_km: number = 2
): Promise<Park[]> {
  try {
    const { data, error } = await supabase.rpc('get_nearby_parks', {
      point_lat: lat,
      point_lng: lng,
      radius_meters: radius_km * 1000,
    });

    if (error) {
      console.error('Error fetching nearby parks:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Failed to fetch nearby parks:', error);
    return [];
  }
}

/**
 * Calculate green space ratio for a route path
 * Estimates how much of the route passes through parks
 */
export async function calculateGreenRatio(
  coordinates: number[][]
): Promise<number> {
  try {
    // Sample points along the route (every 100m approximately)
    const samplePoints = sampleRoutePoints(coordinates, 0.1); // 100m in km

    let greenPoints = 0;

    for (const [lng, lat] of samplePoints) {
      const inPark = await isPointInPark(lat, lng);
      if (inPark) {
        greenPoints++;
      }
    }

    const ratio = samplePoints.length > 0 ? greenPoints / samplePoints.length : 0;
    return Math.round(ratio * 100); // Return as percentage
  } catch (error) {
    console.error('Failed to calculate green ratio:', error);
    return 0;
  }
}

/**
 * Sample points along a route path
 * Returns approximately one point every interval_km
 */
function sampleRoutePoints(
  coordinates: number[][],
  interval_km: number = 0.1
): number[][] {
  if (coordinates.length === 0) return [];

  const samples: number[][] = [coordinates[0]];
  let accumulatedDistance = 0;

  for (let i = 1; i < coordinates.length; i++) {
    const [lng1, lat1] = coordinates[i - 1];
    const [lng2, lat2] = coordinates[i];

    const segmentDistance = haversineDistance(lat1, lng1, lat2, lng2);
    accumulatedDistance += segmentDistance;

    if (accumulatedDistance >= interval_km) {
      samples.push(coordinates[i]);
      accumulatedDistance = 0;
    }
  }

  // Always include the last point
  if (samples[samples.length - 1] !== coordinates[coordinates.length - 1]) {
    samples.push(coordinates[coordinates.length - 1]);
  }

  return samples;
}

/**
 * Haversine distance calculation
 */
function haversineDistance(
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
