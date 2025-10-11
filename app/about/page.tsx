'use client';

import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-green-600">
            Green Path
          </Link>
          <Link
            href="/"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            경로 찾기
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Green Path
          </h1>
          <p className="text-2xl text-gray-600 mb-2">
            AI 기반 도시 생태 경로 플래너
          </p>
          <p className="text-lg text-gray-500">
            건강한 선택을 유도하는 스마트 내비게이션
          </p>
        </section>

        {/* Problem Section */}
        <section className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            왜 Green Path인가요?
          </h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              현재 보편적으로 사용되는 지도 및 내비게이션 서비스는 <strong className="text-red-600">&apos;최단 시간&apos; 또는 &apos;최단 거리&apos;</strong>만을 기준으로 경로를 추천합니다.
            </p>
            <p>
              이로 인해 사용자는 자신도 모르는 사이에 <strong className="text-orange-600">미세먼지 농도가 높은 대로변</strong>이나 <strong className="text-gray-600">녹지가 전혀 없는 삭막한 길</strong>로 안내받으며 건강을 위협받고 있습니다.
            </p>
            <p className="text-green-700 font-semibold">
              Green Path는 기존의 효율성 중심 내비게이션 패러다임을 &apos;건강과 웰빙&apos; 중심으로 전환합니다.
            </p>
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            주요 기능
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Feature 1 */}
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="text-xl font-semibold text-blue-700 mb-2">
                맑은 공기 길
              </h3>
              <p className="text-gray-600">
                실시간 대기질 데이터를 분석하여 미세먼지(PM2.5) 및 초미세먼지(PM10) 노출을 최소화하는 경로를 제안합니다.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="text-xl font-semibold text-green-700 mb-2">
                녹색 길
              </h3>
              <p className="text-gray-600">
                공원, 가로수길, 하천변 등 GIS 데이터를 기반으로 녹지 공간을 최대한 많이 통과하도록 설계된 경로를 제공합니다.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="text-xl font-semibold text-purple-700 mb-2">
                직관적인 비교 대시보드
              </h3>
              <p className="text-gray-600">
                표준, 맑은 공기, 녹색 경로를 지도 위에 시각화하고, 예상 시간, 거리, 미세먼지 감소율, 녹지 통과 비율 등을 명확하게 비교합니다.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="border-l-4 border-indigo-500 pl-4">
              <h3 className="text-xl font-semibold text-indigo-700 mb-2">
                AI 기반 자연어 요약
              </h3>
              <p className="text-gray-600">
                Claude Sonnet 4 AI가 각 경로의 장단점을 쉽고 친절한 자연어로 요약하여 최선의 선택을 도와드립니다.
              </p>
            </div>
          </div>
        </section>

        {/* Technology Section */}
        <section className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            핵심 기술
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                활용 데이터
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li><strong>실시간 대기질:</strong> 한국환경공단(AirKorea) API - PM2.5, PM10 등</li>
                <li><strong>도시 녹지 공간:</strong> 서울 열린데이터 광장 - 공원, 녹지 GIS 데이터</li>
                <li><strong>도로망:</strong> Naver Maps API - 도보 경로, 장소 검색</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                AI 기술
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li><strong>경로 탐색 알고리즘:</strong> 다중 요소(거리, 대기오염, 녹지 근접도) 기반 가중치 그래프</li>
                <li><strong>생성형 AI:</strong> Claude Sonnet 4를 통한 자연어 경로 요약</li>
                <li><strong>공간 분석:</strong> PostgreSQL PostGIS를 활용한 실시간 녹지 비율 계산</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Implementation Status Section */}
        <section className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            구현 현황
          </h2>

          {/* V2.0 - Current Implementation */}
          <div className="mb-8">
            <div className="flex items-center mb-4">
              <span className="px-3 py-1 bg-green-100 text-green-700 font-semibold rounded-full text-sm mr-3">
                V2.0 현재 구현됨
              </span>
              <h3 className="text-2xl font-bold text-green-700">
                베타 서비스 운영 중
              </h3>
            </div>
            <div className="grid md:grid-cols-2 gap-4 ml-4">
              <div className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <div>
                  <p className="font-semibold text-gray-800">Naver Maps API 연동</p>
                  <p className="text-sm text-gray-600">실제 도보 경로 계산 (유료 구독 완료)</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <div>
                  <p className="font-semibold text-gray-800">장소 자동완성 검색</p>
                  <p className="text-sm text-gray-600">Naver Geocoding API 기반 실시간 검색</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <div>
                  <p className="font-semibold text-gray-800">2025년 실제 대기질 데이터</p>
                  <p className="text-sm text-gray-600">40개 서울 측정소 4월 데이터 적용</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <div>
                  <p className="font-semibold text-gray-800">PostGIS 공간 분석</p>
                  <p className="text-sm text-gray-600">실시간 녹지 비율 계산 (강남 4개 공원)</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <div>
                  <p className="font-semibold text-gray-800">Claude AI 경로 요약</p>
                  <p className="text-sm text-gray-600">자연어 기반 경로 설명 자동 생성</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                <div>
                  <p className="font-semibold text-gray-800">3가지 경로 비교 대시보드</p>
                  <p className="text-sm text-gray-600">표준/맑은 공기/녹색 경로 시각화</p>
                </div>
              </div>
            </div>
          </div>

          {/* V3.0 - Future Implementation */}
          <div>
            <div className="flex items-center mb-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 font-semibold rounded-full text-sm mr-3">
                V3.0 향후 구현 예정
              </span>
              <h3 className="text-2xl font-bold text-blue-700">
                차세대 기능 개발 계획
              </h3>
            </div>
            <div className="grid md:grid-cols-2 gap-4 ml-4">
              <div className="flex items-start">
                <span className="text-blue-600 mr-2">○</span>
                <div>
                  <p className="font-semibold text-gray-800">A* 알고리즘 경로 탐색</p>
                  <p className="text-sm text-gray-600">다중 가중치 기반 최적 경로 계산</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-blue-600 mr-2">○</span>
                <div>
                  <p className="font-semibold text-gray-800">서울 전역 녹지 데이터</p>
                  <p className="text-sm text-gray-600">강남 4개 → 서울 전체 공원 확장</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-blue-600 mr-2">○</span>
                <div>
                  <p className="font-semibold text-gray-800">대기질 공간 보간</p>
                  <p className="text-sm text-gray-600">경로 전체 구간 대기질 상세 분석</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-blue-600 mr-2">○</span>
                <div>
                  <p className="font-semibold text-gray-800">사용자 계정 시스템</p>
                  <p className="text-sm text-gray-600">경로 저장, 이력 관리 기능</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-blue-600 mr-2">○</span>
                <div>
                  <p className="font-semibold text-gray-800">턴바이턴 내비게이션</p>
                  <p className="text-sm text-gray-600">실시간 음성 길안내 기능</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-blue-600 mr-2">○</span>
                <div>
                  <p className="font-semibold text-gray-800">조용한 길 옵션</p>
                  <p className="text-sm text-gray-600">소음 공해 데이터 기반 경로 제공</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Expected Impact Section */}
        <section className="bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl shadow-lg p-8 mb-8 text-white">
          <h2 className="text-3xl font-bold mb-6">
            기대 효과
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">국민 건강 증진</h3>
              <p className="text-green-50">
                미세먼지 노출 감소를 통한 호흡기 질환 예방 및 건강 수준 향상
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">삶의 질 향상</h3>
              <p className="text-green-50">
                녹지 공간 접근성 증대로 스트레스 감소 및 정서적 안정 기여
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">환경 인식 제고</h3>
              <p className="text-green-50">
                도시 환경 데이터 노출을 통한 시민 환경 인식 향상
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="text-center bg-white rounded-2xl shadow-lg p-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            지금 바로 시작해보세요
          </h2>
          <p className="text-gray-600 mb-6">
            더 건강하고 쾌적한 도보 경로를 경험해보세요
          </p>
          <Link
            href="/"
            className="inline-block px-8 py-4 bg-green-600 text-white text-lg font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-lg"
          >
            경로 찾기 시작하기
          </Link>
        </section>

        {/* Footer */}
        <footer className="text-center mt-16 text-gray-500 text-sm">
          <p>2025 공공 AI 혁신 대국민 아이디어 공모전 출품작</p>
          <p className="mt-2">Green Path - AI 기반 도시 생태 경로 플래너</p>
        </footer>
      </main>
    </div>
  );
}
