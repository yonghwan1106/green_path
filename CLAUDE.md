# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Green Path** is an AI-powered urban eco-route planner built for the "2025 Public AI Innovation Idea Contest". It provides health-focused walking routes that optimize for air quality and green spaces, not just shortest distance/time.

### Core Route Types
- **Standard Route**: Fastest path (baseline)
- **Clear Air Route**: Minimizes fine dust (PM) exposure
- **Green Route**: Maximizes parks and green space coverage

## Technology Stack

- **Framework**: Next.js 15.5 (App Router) with React 19
- **Language**: TypeScript 5.0
- **Styling**: Tailwind CSS 4.0
- **Database**: Supabase (PostgreSQL with PostGIS)
- **AI**: Claude Sonnet 4 API (Anthropic)
- **Maps**: Naver Maps API
- **Air Quality**: AirKorea API

## Development Commands

### Essential Commands
```bash
npm run dev          # Start development server (uses Turbopack)
npm run build        # Production build (uses Turbopack)
npm start            # Start production server
npm run lint         # Run ESLint
```

### Development Server
- Development runs on `http://localhost:3000`
- Uses Turbopack for faster builds
- Hot reload is enabled by default

## Architecture Overview

### Application Structure

```
app/
├── api/
│   ├── routes/route.ts         # V1: Mock route calculation
│   ├── routes-v2/route.ts      # V2: Real Naver Directions API integration
│   ├── geocode/route.ts        # V2: Place search/geocoding API
│   ├── airquality/route.ts     # V2: Real-time air quality data (AirKorea)
│   └── summary/route.ts        # POST endpoint: Claude AI route summarization
├── layout.tsx                  # Root layout with metadata
├── page.tsx                    # Main page (client component, uses V2 APIs)
└── NaverMapScript.tsx          # Naver Maps SDK loader

components/
├── MapComponent.tsx            # Map visualization (Naver Maps)
├── RouteCards.tsx              # Route comparison cards UI
├── SearchBar.tsx               # V1: Coordinate input only
└── SearchBarV2.tsx             # V2: Place autocomplete with real-time suggestions

lib/
├── supabase.ts                 # Supabase client singleton
├── supabase-parks.ts           # PostGIS helper functions for park data
└── airquality-local.ts         # Local air quality data (Excel/JSON fallback)

types/
├── index.ts                    # Core TypeScript interfaces
└── naver-maps.d.ts             # Naver Maps type declarations
```

### Data Flow (V2.0)

1. **Place Search** (NEW in V2.0):
   - User types 2+ characters in `SearchBarV2`
   - Component calls `/api/geocode?query=...`
   - Naver Geocoding API returns up to 5 place suggestions
   - User selects place → sets `Location` with lat/lng

2. **Route Search**:
   - User clicks "경로 찾기" button
   - `page.tsx` calls `/api/routes-v2` with start/end `Location` objects
   - API fetches real-time air quality from `/api/airquality`
   - API calls Naver Directions API for standard route
   - API creates eco-route variations with path offsets
   - Returns `RouteResponse` with 3 variants + data source info
   - Routes stored in state, passed to `MapComponent` and `RouteCards`
   - **Auto-selects 'clear_air' route** to show AI summary immediately

3. **AI Summary Generation**:
   - `RouteCards` automatically calls `/api/summary` for selected route
   - API constructs prompt with route metrics
   - Claude Sonnet 4 generates 1-sentence Korean summary
   - Fallback summaries provided if API fails
   - Summary displayed in route card

4. **Map Rendering**:
   - `MapComponent` receives routes as GeoJSON LineStrings
   - Dynamically loaded (SSR disabled) to avoid server-side issues
   - Selected route highlighted with thicker stroke
   - Start/end markers with custom HTML icons

### Key TypeScript Interfaces

```typescript
// Core location type
interface Location {
  lat: number;
  lng: number;
}

// Route with metrics
interface Route {
  path: { type: string; coordinates: number[][] };  // GeoJSON
  duration_min: number;
  distance_km: number;
  pm_reduction_pct?: number;    // Only for clear_air route
  green_ratio_pct?: number;     // Only for green route
}

// API response shape
interface RouteResponse {
  standard: Route;
  clear_air: Route;
  green: Route;
}
```

## Environment Variables

Required in `.env.local`:

```env
# Supabase (Database)
NEXT_PUBLIC_SUPABASE_URL=https://dqadeitzmtlltdmccmrs.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your_key>

# Naver Maps API
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID=<your_id>
NAVER_MAP_CLIENT_SECRET=<your_secret>

# AirKorea API (Air quality data)
AIRKOREA_API_KEY=<your_key>

# Claude AI
ANTHROPIC_API_KEY=<your_key>
```

## Current Implementation Status

### ✅ V2.0 - Production Ready (Current)
**Major Features Implemented:**
- ✅ **Real Naver Maps Directions API** integration (`/api/routes-v2`)
  - Fetches actual driving routes from Naver Maps
  - Applies path variations for eco-route alternatives
  - Graceful fallback to mock data if API fails

- ✅ **Place Autocomplete** (`SearchBarV2.tsx` + `/api/geocode`)
  - Real-time place search using Naver Geocoding API
  - Auto-suggestion dropdown with 5 results
  - Supports Korean addresses and landmarks

- ✅ **Real-time Air Quality Data** (`/api/airquality`)
  - Integrates with AirKorea API (with local data fallback)
  - Local Excel data integration via `lib/airquality-local.ts`
  - Calculates PM reduction percentage based on actual PM2.5 levels
  - Three-tier fallback: API → Local data → Mock defaults

- ✅ **Supabase PostGIS Integration** (NEW)
  - Real park/green space data from `parks_seoul` table
  - PostgreSQL functions: `is_point_in_park()`, `get_nearby_parks()`
  - `calculateGreenRatio()` samples route points and checks park coverage
  - Green route percentages now based on actual spatial data

- ✅ **Auto-selected AI Summary**
  - "맑은 공기 길" route automatically selected after search
  - Claude Sonnet 4 summary displayed immediately
  - Improved UX compared to V1.0

**Technical Improvements:**
- All external API calls have error handling and fallbacks
- Response includes `_source` field to indicate data origin (api/mock/fallback)
- SearchBarV2 with click-outside detection for dropdown
- PostGIS spatial queries for accurate green space calculations
- V2.0 Beta badge displayed in UI

### V1.0 - Initial Prototype
- ✅ Basic UI with map, search bar, and route cards
- ✅ Mock route calculation (simple linear paths with variation)
- ✅ Claude Sonnet 4 AI summaries for routes
- ✅ 3 route comparison interface
- ✅ Responsive design with Tailwind CSS

### Still Using Mock/Simplified Data
- **Route variations**: Eco-routes use path variation from standard route (not true A* pathfinding)
- **Air quality spatial**: Uses nearest station, not full spatial interpolation along route

### Planned (V3.0 - Future)
- True A* pathfinding with multi-weighted graph for eco-routes
- Spatial interpolation of air quality data across entire route (currently point-based)
- "Quiet Route" option (noise pollution data)
- User accounts and saved routes
- Turn-by-turn navigation
- Map long-press to set start/end points
- More comprehensive park database coverage

## Important Patterns

### Client Components
- All components using hooks must include `'use client'` directive
- `MapComponent` is dynamically imported to avoid SSR (Naver Maps requires window object)

### API Routes
- Follow Next.js 15 App Router conventions: `route.ts` files
- Use `NextRequest` and `NextResponse` types
- Always validate request body before processing
- Provide fallback responses for external API failures

### Error Handling
- API routes return appropriate HTTP status codes (400, 500)
- User-facing errors shown via browser `alert()` (consider toast notifications in V2)
- Console logging for debugging

## Testing Routes Locally

### V2.0 Testing (Current)
1. Run `npm run dev`
2. Open `http://localhost:3003` (or whichever port is available)
3. **Option 1 - Quick Fill**: Click "강남역 입력" and "코엑스 입력"
4. **Option 2 - Search**: Type place name (e.g., "서울역") and select from dropdown
5. Click "경로 찾기" button
6. **Observe**:
   - 3 route variants displayed on map (gray, blue, green)
   - "맑은 공기 길" automatically selected with AI summary
   - Route cards show time, distance, and key metrics
   - V2.0 Beta badge visible in search panel

### Checking Data Sources
- Look for `_source` field in API responses:
  - `naver_api`: Using real Naver Maps data ✅
  - `airkorea_api`: Using real air quality data ✅
  - `mock_fallback`: Using fallback data (API unavailable)
  - `error_fallback`: Error occurred, using safe defaults

## Documentation

See `docs/` folder for detailed specifications:
- `proposal.md`: Contest submission proposal
- `userjourney.md`: Persona-based user scenarios
- `prd1.0.md`: Initial product requirements
- `prd2.0.md`: Detailed development requirements

## Development Notes

### V2.0 Status
- **V2.0 is production-ready** with real API integrations
- Successfully integrates Naver Maps Directions, Geocoding, and AirKorea APIs
- All external API calls have proper error handling and fallbacks
- Claude Sonnet 4 provides natural language route summaries (key differentiator)
- Ready for public demonstration and contest submission

### Migration from V1 to V2
- `page.tsx` now uses `/api/routes-v2` instead of `/api/routes`
- `SearchBarV2` replaces `SearchBar` for place autocomplete
- All V1 code preserved for reference (not deleted)
- Backward compatible: V2 APIs fall back to V1-style mock data if external APIs fail

### Known Limitations
- Eco-routes use geometric path variation, not true A* pathfinding
- Air quality is point-based (nearest station), not spatially interpolated along route
- Park coverage currently limited to 4 parks in Gangnam area (Seoul)
- Naver Directions API requires paid subscription (falls back to mock routes)
- No user authentication or saved routes yet

### Future Enhancements (V3.0)
- Implement true A* algorithm with multi-weighted cost function
- Expand park database to cover all of Seoul (currently 4 parks in Gangnam)
- Add spatial interpolation for air quality along entire route
- Upgrade to paid Naver Directions API plan for real route calculations
- User accounts with route history
- Turn-by-turn navigation
- Offline map caching
