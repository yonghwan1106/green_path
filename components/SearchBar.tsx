'use client';

import { useState, useEffect } from 'react';
import { Location } from '@/types';

interface SearchBarProps {
  startLocation: Location | null;
  endLocation: Location | null;
  onStartLocationChange: (location: Location | null) => void;
  onEndLocationChange: (location: Location | null) => void;
  onSearch: () => void;
  loading: boolean;
}

export default function SearchBar({
  startLocation,
  endLocation,
  onStartLocationChange,
  onEndLocationChange,
  onSearch,
  loading,
}: SearchBarProps) {
  // Use local state for input text to allow free typing
  const [startInput, setStartInput] = useState('');
  const [endInput, setEndInput] = useState('');

  // Sync input fields when locations are set programmatically (e.g., quick fill buttons)
  useEffect(() => {
    if (startLocation) {
      setStartInput(`${startLocation.lat}, ${startLocation.lng}`);
    }
  }, [startLocation]);

  useEffect(() => {
    if (endLocation) {
      setEndInput(`${endLocation.lat}, ${endLocation.lng}`);
    }
  }, [endLocation]);

  // For prototype, use simple coordinate inputs
  const handleStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setStartInput(value);

    if (value === '') {
      onStartLocationChange(null);
      return;
    }
    // Parse format: "lat, lng" e.g., "37.5172, 127.0473"
    const parts = value.split(',').map((p) => p.trim());
    if (parts.length === 2) {
      const lat = parseFloat(parts[0]);
      const lng = parseFloat(parts[1]);
      if (!isNaN(lat) && !isNaN(lng)) {
        onStartLocationChange({ lat, lng });
      }
    }
  };

  const handleEndChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEndInput(value);

    if (value === '') {
      onEndLocationChange(null);
      return;
    }
    const parts = value.split(',').map((p) => p.trim());
    if (parts.length === 2) {
      const lat = parseFloat(parts[0]);
      const lng = parseFloat(parts[1]);
      if (!isNaN(lat) && !isNaN(lng)) {
        onEndLocationChange({ lat, lng });
      }
    }
  };

  // Quick fill buttons for common locations
  const fillGangnamStation = () => {
    onStartLocationChange({ lat: 37.4979, lng: 127.0276 });
  };

  const fillCoex = () => {
    onEndLocationChange({ lat: 37.5126, lng: 127.0590 });
  };

  return (
    <div className="bg-white shadow-lg rounded-lg p-4 space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          출발지
        </label>
        <input
          type="text"
          placeholder="위도, 경도 (예: 37.4979, 127.0276)"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
          onChange={handleStartChange}
          value={startInput}
        />
        <button
          onClick={fillGangnamStation}
          className="text-xs text-blue-600 hover:underline mt-1"
        >
          강남역 입력
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          목적지
        </label>
        <input
          type="text"
          placeholder="위도, 경도 (예: 37.5126, 127.0590)"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
          onChange={handleEndChange}
          value={endInput}
        />
        <button
          onClick={fillCoex}
          className="text-xs text-blue-600 hover:underline mt-1"
        >
          코엑스 입력
        </button>
      </div>

      <button
        onClick={onSearch}
        disabled={!startLocation || !endLocation || loading}
        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? '검색 중...' : '경로 찾기'}
      </button>
    </div>
  );
}
