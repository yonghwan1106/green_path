'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import SearchBarV2 from '@/components/SearchBarV2';
import RouteCards from '@/components/RouteCards';
import { Location, RouteResponse } from '@/types';

// Dynamically import Map component to avoid SSR issues
const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <p>지도를 로딩중입니다...</p>
    </div>
  ),
});

export default function Home() {
  const [startLocation, setStartLocation] = useState<Location | null>(null);
  const [endLocation, setEndLocation] = useState<Location | null>(null);
  const [routes, setRoutes] = useState<RouteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<'standard' | 'clear_air' | 'green' | null>(null);

  const handleSearch = async () => {
    if (!startLocation || !endLocation) {
      alert('출발지와 목적지를 모두 선택해주세요.');
      return;
    }

    setLoading(true);
    try {
      // Use V2 API with real Naver Maps integration
      const response = await fetch('/api/routes-v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          start: startLocation,
          end: endLocation,
        }),
      });

      if (!response.ok) {
        throw new Error('경로 검색에 실패했습니다.');
      }

      const data: RouteResponse = await response.json();
      setRoutes(data);
      // Auto-select 'clear_air' route to show AI summary immediately
      setSelectedRoute('clear_air');
    } catch (error) {
      console.error('Error fetching routes:', error);
      alert('경로 검색 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="bg-green-600 text-white p-4 shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Green Path</h1>
            <p className="text-sm mt-1">AI 기반 도시 생태 경로 플래너</p>
          </div>
          <a
            href="/about"
            className="px-4 py-2 bg-white text-green-600 rounded-lg hover:bg-green-50 transition-colors font-semibold"
          >
            프로젝트 소개
          </a>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 relative">
        {/* Search Bar */}
        <div className="absolute top-4 left-4 right-4 z-10 max-w-md">
          <SearchBarV2
            startLocation={startLocation}
            endLocation={endLocation}
            onStartLocationChange={setStartLocation}
            onEndLocationChange={setEndLocation}
            onSearch={handleSearch}
            loading={loading}
          />
        </div>

        {/* Map */}
        <div className="w-full h-full">
          <MapComponent
            startLocation={startLocation}
            endLocation={endLocation}
            routes={routes}
            selectedRoute={selectedRoute}
          />
        </div>

        {/* Route Cards */}
        {routes && (
          <div className="absolute bottom-4 left-4 right-4 z-10">
            <RouteCards
              routes={routes}
              selectedRoute={selectedRoute}
              onSelectRoute={setSelectedRoute}
            />
          </div>
        )}
      </div>
    </main>
  );
}
