# Green Path - AI 기반 도시 생태 경로 플래너

![Green Path Logo](https://img.shields.io/badge/Green%20Path-Eco%20Route%20Planner-green)
![Next.js](https://img.shields.io/badge/Next.js-15.5-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)

## 📝 프로젝트 개요

**Green Path**는 『2025년 공공 AI 혁신 대국민 아이디어 공모전』을 위한 AI 기반 도시 생태 경로 플래너입니다. 기존의 최단 거리/시간 중심 내비게이션을 넘어, 시민의 건강과 웰빙을 최우선으로 고려하는 차세대 경로 추천 서비스입니다.

### 핵심 기능

- 🚶 **표준 경로**: 기존의 최단 시간 기반 경로
- 💨 **맑은 공기 길**: 미세먼지 노출을 최소화하는 경로
- 🌳 **녹색 길**: 공원과 녹지 공간을 최대한 통과하는 경로
- 🤖 **Claude AI 요약**: 각 경로의 장단점을 자연어로 설명

## 🏗️ 기술 스택

### Frontend
- **Next.js 15.5** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **React 19**

### Backend
- **Next.js API Routes** (Serverless Functions)
- **Supabase** (PostgreSQL + PostGIS)
- **Claude Sonnet 4 API** (Anthropic)

### External APIs
- **Naver Maps API** (지도 및 경로 탐색)
- **AirKorea API** (실시간 대기질 데이터)

## 📦 설치 및 실행

### 1. 저장소 클론 및 의존성 설치

```bash
cd green_path
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일에 다음 환경 변수를 설정하세요:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://dqadeitzmtlltdmccmrs.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Naver Maps API
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID=your_naver_map_client_id
NAVER_MAP_CLIENT_SECRET=your_naver_map_client_secret

# AirKorea API
AIRKOREA_API_KEY=your_airkorea_api_key

# Claude AI API
ANTHROPIC_API_KEY=your_anthropic_api_key
```

### 3. 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 에서 애플리케이션을 확인할 수 있습니다.

### 4. 프로덕션 빌드

```bash
npm run build
npm start
```

## 🗺️ 프로젝트 구조

```
green_path/
├── app/
│   ├── api/
│   │   ├── routes/        # 경로 탐색 API
│   │   └── summary/       # AI 요약 생성 API
│   ├── layout.tsx
│   └── page.tsx           # 메인 페이지
├── components/
│   ├── MapComponent.tsx   # 지도 컴포넌트
│   ├── RouteCards.tsx     # 경로 비교 카드
│   └── SearchBar.tsx      # 검색 바
├── lib/
│   └── supabase.ts        # Supabase 클라이언트
├── types/
│   └── index.ts           # TypeScript 타입 정의
└── docs/
    ├── proposal.md        # 공모전 기획서
    ├── userjourney.md     # 사용자 여정
    ├── prd1.0.md          # 제품 요구 문서 1.0
    └── prd2.0.md          # 제품 요구 문서 2.0
```

## 📚 주요 문서

- [제안서 (proposal.md)](./docs/proposal.md): 공모전 제출용 기획서
- [사용자 여정 (userjourney.md)](./docs/userjourney.md): 페르소나 기반 사용자 시나리오
- [PRD 1.0 (prd1.0.md)](./docs/prd1.0.md): 초기 제품 요구 문서
- [PRD 2.0 (prd2.0.md)](./docs/prd2.0.md): 상세 개발 요구 문서

## 🎯 구현된 기능 (PRD 기준)

### Epic 1: 경로 탐색 설정
- ✅ F-1.1: 지도 인터페이스 (Placeholder)
- ✅ F-1.2: 출발지/목적지 입력
- ✅ F-1.3: 경로 탐색 실행

### Epic 2: AI 에코 경로 계산
- ✅ F-2.1: 표준 경로 (최단 시간)
- ✅ F-2.2: 맑은 공기 길 (대기오염 최소화)
- ✅ F-2.3: 녹색 길 (녹지 공간 최대화)

### Epic 3: 경로 시각화 및 의사결정 지원
- ✅ F-3.1: 다중 경로 표시
- ✅ F-3.2: 경로 비교 카드
- ✅ F-3.3: AI 자연어 요약 (Claude Sonnet 4)

## 🔮 향후 계획 (V2.0)

- [ ] Naver Maps API 실제 연동
- [ ] AirKorea API 실시간 대기질 데이터 통합
- [ ] A* 알고리즘 실제 구현 (다중 가중치 기반)
- [ ] '조용한 길' 옵션 추가 (소음 공해 데이터 활용)
- [ ] 사용자 계정 및 경로 저장 기능
- [ ] 턴바이턴 내비게이션

## 🤝 기여

이 프로젝트는 2025년 공공 AI 혁신 대국민 아이디어 공모전 출품작입니다.

## 📄 라이센스

MIT License

## 👨‍💻 개발자

Claude Code로 개발되었습니다.

---

**Green Path** - 더 건강한 도시, 더 쾌적한 산책을 위한 AI 경로 플래너
