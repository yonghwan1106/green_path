'use client';

import { useState, useEffect, useRef } from 'react';
import { Location, Place } from '@/types';

interface SearchBarProps {
  startLocation: Location | null;
  endLocation: Location | null;
  onStartLocationChange: (location: Location | null) => void;
  onEndLocationChange: (location: Location | null) => void;
  onSearch: () => void;
  loading: boolean;
}

export default function SearchBarV2({
  startLocation,
  endLocation,
  onStartLocationChange,
  onEndLocationChange,
  onSearch,
  loading,
}: SearchBarProps) {
  const [startInput, setStartInput] = useState('');
  const [endInput, setEndInput] = useState('');
  const [startSuggestions, setStartSuggestions] = useState<Place[]>([]);
  const [endSuggestions, setEndSuggestions] = useState<Place[]>([]);
  const [showStartSuggestions, setShowStartSuggestions] = useState(false);
  const [showEndSuggestions, setShowEndSuggestions] = useState(false);
  const startInputRef = useRef<HTMLDivElement>(null);
  const endInputRef = useRef<HTMLDivElement>(null);

  // Fetch suggestions from geocoding API
  const fetchSuggestions = async (query: string): Promise<Place[]> => {
    if (query.length < 2) return [];

    try {
      const response = await fetch(`/api/geocode?query=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        return data.results || [];
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
    return [];
  };

  // Handle start input change
  const handleStartInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setStartInput(value);

    if (value.length >= 2) {
      const suggestions = await fetchSuggestions(value);
      setStartSuggestions(suggestions);
      setShowStartSuggestions(true);
    } else {
      setStartSuggestions([]);
      setShowStartSuggestions(false);
    }
  };

  // Handle end input change
  const handleEndInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEndInput(value);

    if (value.length >= 2) {
      const suggestions = await fetchSuggestions(value);
      setEndSuggestions(suggestions);
      setShowEndSuggestions(true);
    } else {
      setEndSuggestions([]);
      setShowEndSuggestions(false);
    }
  };

  // Select start location
  const selectStartLocation = (place: Place) => {
    setStartInput(place.name);
    onStartLocationChange(place.location);
    setShowStartSuggestions(false);
  };

  // Select end location
  const selectEndLocation = (place: Place) => {
    setEndInput(place.name);
    onEndLocationChange(place.location);
    setShowEndSuggestions(false);
  };

  // Quick fill buttons
  const fillGangnamStation = () => {
    const gangnam = {
      name: '강남역',
      location: { lat: 37.4979, lng: 127.0276 }
    };
    setStartInput(gangnam.name);
    onStartLocationChange(gangnam.location);
  };

  const fillCoex = () => {
    const coex = {
      name: '코엑스',
      location: { lat: 37.5126, lng: 127.0590 }
    };
    setEndInput(coex.name);
    onEndLocationChange(coex.location);
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (startInputRef.current && !startInputRef.current.contains(event.target as Node)) {
        setShowStartSuggestions(false);
      }
      if (endInputRef.current && !endInputRef.current.contains(event.target as Node)) {
        setShowEndSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="bg-white shadow-lg rounded-lg p-4 space-y-3">
      {/* Start Location */}
      <div ref={startInputRef} className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          출발지
        </label>
        <input
          type="text"
          placeholder="장소명 또는 주소 입력"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
          value={startInput}
          onChange={handleStartInputChange}
        />
        <button
          onClick={fillGangnamStation}
          className="text-xs text-blue-600 hover:underline mt-1"
        >
          강남역 입력
        </button>

        {/* Start Suggestions Dropdown */}
        {showStartSuggestions && startSuggestions.length > 0 && (
          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
            {startSuggestions.map((place, index) => (
              <button
                key={index}
                onClick={() => selectStartLocation(place)}
                className="w-full text-left px-3 py-2 hover:bg-gray-100 border-b last:border-b-0"
              >
                <div className="font-medium text-sm">{place.name}</div>
                <div className="text-xs text-gray-500">{place.address}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* End Location */}
      <div ref={endInputRef} className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          목적지
        </label>
        <input
          type="text"
          placeholder="장소명 또는 주소 입력"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
          value={endInput}
          onChange={handleEndInputChange}
        />
        <button
          onClick={fillCoex}
          className="text-xs text-blue-600 hover:underline mt-1"
        >
          코엑스 입력
        </button>

        {/* End Suggestions Dropdown */}
        {showEndSuggestions && endSuggestions.length > 0 && (
          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
            {endSuggestions.map((place, index) => (
              <button
                key={index}
                onClick={() => selectEndLocation(place)}
                className="w-full text-left px-3 py-2 hover:bg-gray-100 border-b last:border-b-0"
              >
                <div className="font-medium text-sm">{place.name}</div>
                <div className="text-xs text-gray-500">{place.address}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search Button */}
      <button
        onClick={onSearch}
        disabled={!startLocation || !endLocation || loading}
        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? '검색 중...' : '경로 찾기'}
      </button>

      {/* V2.0 Beta Badge */}
      <div className="text-center">
        <span className="text-xs text-gray-500 bg-blue-100 px-2 py-1 rounded">
          V2.0 Beta - 실시간 장소 검색 지원
        </span>
      </div>
    </div>
  );
}
