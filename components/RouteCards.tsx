'use client';

import { useState, useEffect } from 'react';
import { RouteResponse } from '@/types';

interface RouteCardsProps {
  routes: RouteResponse;
  selectedRoute: 'standard' | 'clear_air' | 'green' | null;
  onSelectRoute: (route: 'standard' | 'clear_air' | 'green') => void;
}

export default function RouteCards({
  routes,
  selectedRoute,
  onSelectRoute,
}: RouteCardsProps) {
  const [summaries, setSummaries] = useState<{ [key: string]: string }>({});
  const [loadingSummary, setLoadingSummary] = useState(false);

  const getRouteColor = (routeType: string) => {
    switch (routeType) {
      case 'standard':
        return 'border-gray-400 bg-gray-50';
      case 'clear_air':
        return 'border-blue-400 bg-blue-50';
      case 'green':
        return 'border-green-400 bg-green-50';
      default:
        return 'border-gray-400 bg-gray-50';
    }
  };

  const getRouteIcon = (routeType: string) => {
    switch (routeType) {
      case 'standard':
        return '🚶';
      case 'clear_air':
        return '💨';
      case 'green':
        return '🌳';
      default:
        return '🚶';
    }
  };

  const getRouteName = (routeType: string) => {
    switch (routeType) {
      case 'standard':
        return '표준 경로';
      case 'clear_air':
        return '맑은 공기 길';
      case 'green':
        return '녹색 길';
      default:
        return '경로';
    }
  };

  useEffect(() => {
    if (selectedRoute && !summaries[selectedRoute]) {
      fetchSummary(selectedRoute);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoute]);

  const fetchSummary = async (routeType: 'standard' | 'clear_air' | 'green') => {
    setLoadingSummary(true);
    try {
      const response = await fetch('/api/summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          routeType,
          routes,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setSummaries((prev) => ({
          ...prev,
          [routeType]: data.summary,
        }));
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    } finally {
      setLoadingSummary(false);
    }
  };

  const RouteCard = ({
    routeType,
    route,
  }: {
    routeType: 'standard' | 'clear_air' | 'green';
    route: { duration_min: number; distance_km: number; pm_reduction_pct?: number; green_ratio_pct?: number };
  }) => {
    const isSelected = selectedRoute === routeType;
    const timeDiff =
      routeType !== 'standard'
        ? route.duration_min - routes.standard.duration_min
        : 0;

    return (
      <div
        className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
          getRouteColor(routeType)
        } ${
          isSelected
            ? 'ring-4 ring-offset-2 ring-blue-500'
            : 'hover:shadow-lg'
        }`}
        onClick={() => onSelectRoute(routeType)}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{getRouteIcon(routeType)}</span>
            <h3 className="font-bold text-lg">{getRouteName(routeType)}</h3>
          </div>
          {timeDiff > 0 && (
            <span className="text-sm text-gray-600">+{timeDiff}분</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm mb-2">
          <div>
            <p className="text-gray-600">소요 시간</p>
            <p className="font-semibold">{route.duration_min}분</p>
          </div>
          <div>
            <p className="text-gray-600">거리</p>
            <p className="font-semibold">{route.distance_km.toFixed(1)}km</p>
          </div>
        </div>

        {route.pm_reduction_pct !== undefined && (
          <div className="bg-blue-100 rounded p-2 text-sm mb-2">
            <p className="text-blue-800 font-semibold">
              미세먼지 노출 {route.pm_reduction_pct}% 감소
            </p>
          </div>
        )}

        {route.green_ratio_pct !== undefined && (
          <div className="bg-green-100 rounded p-2 text-sm mb-2">
            <p className="text-green-800 font-semibold">
              녹지 통과 비율 {route.green_ratio_pct}%
            </p>
          </div>
        )}

        {isSelected && summaries[routeType] && (
          <div className="mt-3 pt-3 border-t border-gray-300">
            <p className="text-sm text-gray-700 italic">
              {summaries[routeType]}
            </p>
          </div>
        )}

        {isSelected && loadingSummary && (
          <div className="mt-3 pt-3 border-t border-gray-300">
            <p className="text-sm text-gray-500 italic">요약 생성 중...</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-4">
      <h2 className="text-lg font-bold mb-4 text-gray-800">
        경로 옵션 비교
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <RouteCard routeType="standard" route={routes.standard} />
        <RouteCard routeType="clear_air" route={routes.clear_air} />
        <RouteCard routeType="green" route={routes.green} />
      </div>
    </div>
  );
}
