'use client';

import { useEffect, useRef, useState } from 'react';
import { Location, RouteResponse } from '@/types';

interface MapComponentProps {
  startLocation: Location | null;
  endLocation: Location | null;
  routes: RouteResponse | null;
  selectedRoute: 'standard' | 'clear_air' | 'green' | null;
}

export default function MapComponent({
  startLocation,
  endLocation,
  routes,
  selectedRoute,
}: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const polylinesRef = useRef<any[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize Naver Map
  useEffect(() => {
    const initMap = () => {
      if (typeof window !== 'undefined' && window.naver && window.naver.maps) {
        if (mapRef.current && !mapInstanceRef.current) {
          // 서울 강남역 중심으로 지도 초기화
          const mapOptions = {
            center: new window.naver.maps.LatLng(37.4979, 127.0276),
            zoom: 14,
            zoomControl: true,
            zoomControlOptions: {
              position: window.naver.maps.Position.TOP_RIGHT,
            },
          };

          mapInstanceRef.current = new window.naver.maps.Map(
            mapRef.current,
            mapOptions
          );
          setMapLoaded(true);
          console.log('Naver Map initialized successfully');
        }
      }
    };

    // Check if script is already loaded
    if (typeof window !== 'undefined' && window.naver && window.naver.maps) {
      initMap();
    } else {
      // Wait for script to load
      const checkInterval = setInterval(() => {
        if (typeof window !== 'undefined' && window.naver && window.naver.maps) {
          initMap();
          clearInterval(checkInterval);
        }
      }, 100);

      return () => clearInterval(checkInterval);
    }
  }, []);

  // Clear markers
  const clearMarkers = () => {
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];
  };

  // Clear polylines
  const clearPolylines = () => {
    polylinesRef.current.forEach((polyline) => polyline.setMap(null));
    polylinesRef.current = [];
  };

  // Update markers for start and end locations
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded || !window.naver?.maps) return;

    clearMarkers();

    if (startLocation) {
      const startMarker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(
          startLocation.lat,
          startLocation.lng
        ),
        map: mapInstanceRef.current,
        title: '출발지',
        icon: {
          content: `<div style="background: #10b981; color: white; padding: 8px 12px; border-radius: 20px; font-weight: bold; box-shadow: 0 2px 6px rgba(0,0,0,0.3);">📍 출발</div>`,
          anchor: new window.naver.maps.Point(35, 40),
        },
      });
      markersRef.current.push(startMarker);
    }

    if (endLocation) {
      const endMarker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(
          endLocation.lat,
          endLocation.lng
        ),
        map: mapInstanceRef.current,
        title: '목적지',
        icon: {
          content: `<div style="background: #3b82f6; color: white; padding: 8px 12px; border-radius: 20px; font-weight: bold; box-shadow: 0 2px 6px rgba(0,0,0,0.3);">🎯 도착</div>`,
          anchor: new window.naver.maps.Point(35, 40),
        },
      });
      markersRef.current.push(endMarker);
    }

    // Adjust map bounds to show both markers
    if (startLocation && endLocation) {
      const bounds = new window.naver.maps.LatLngBounds(
        new window.naver.maps.LatLng(
          Math.min(startLocation.lat, endLocation.lat),
          Math.min(startLocation.lng, endLocation.lng)
        ),
        new window.naver.maps.LatLng(
          Math.max(startLocation.lat, endLocation.lat),
          Math.max(startLocation.lng, endLocation.lng)
        )
      );
      mapInstanceRef.current.fitBounds(bounds, { top: 100, right: 50, bottom: 250, left: 50 });
    }
  }, [startLocation, endLocation, mapLoaded]);

  // Draw routes on map
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded || !window.naver?.maps || !routes) return;

    clearPolylines();

    const routeColors = {
      standard: '#6b7280',
      clear_air: '#3b82f6',
      green: '#10b981',
    };

    const routeWidths = {
      standard: 4,
      clear_air: 4,
      green: 4,
    };

    // Draw all routes
    Object.entries(routes).forEach(([routeType, routeData]) => {
      // Skip if path or coordinates are missing
      if (!routeData || !routeData.path || !routeData.path.coordinates) {
        console.warn(`Missing coordinates for route: ${routeType}`);
        return;
      }

      const path = routeData.path.coordinates.map(
        (coord: number[]) =>
          new window.naver.maps.LatLng(coord[1], coord[0]) // [lng, lat] -> LatLng(lat, lng)
      );

      const isSelected = selectedRoute === routeType;
      const polyline = new window.naver.maps.Polyline({
        path: path,
        strokeColor: routeColors[routeType as keyof typeof routeColors],
        strokeWeight: isSelected ? routeWidths[routeType as keyof typeof routeWidths] + 2 : routeWidths[routeType as keyof typeof routeWidths],
        strokeOpacity: isSelected ? 1 : 0.6,
        map: mapInstanceRef.current,
      });

      polylinesRef.current.push(polyline);
    });
  }, [routes, selectedRoute, mapLoaded]);

  return (
    <div className="w-full h-screen bg-gray-200 relative">
      <div
        ref={mapRef}
        className="w-full h-full"
        style={{ minHeight: '600px' }}
      />
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="text-4xl mb-4">🗺️</div>
            <p className="text-gray-600">지도를 로딩 중입니다...</p>
          </div>
        </div>
      )}
    </div>
  );
}
