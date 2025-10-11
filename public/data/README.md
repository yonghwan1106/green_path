# AirKorea 로컬 데이터 통합 가이드

## 개요

공공데이터포털(data.go.kr)의 AirKorea API가 다운되었을 때를 대비하여, 로컬 Excel 데이터를 사용할 수 있습니다.

## 데이터 준비 방법

### 1. Excel 파일 구조

Excel 파일에 다음 컬럼이 필요합니다:

| 컬럼명 | 설명 | 예시 |
|--------|------|------|
| 측정소명 (Station Name) | 측정소 이름 | 종로구, 강남구 |
| 위도 (Latitude) | 측정소 위도 | 37.5720 |
| 경도 (Longitude) | 측정소 경도 | 126.9794 |
| 초미세먼지 (PM2.5) | PM2.5 농도 (㎍/m³) | 28 |
| 미세먼지 (PM10) | PM10 농도 (㎍/m³) | 45 |
| 측정시간 (Measurement Time) | 측정 시간 (선택) | 2025-10-11 12:00 |

### 2. Excel을 JSON으로 변환

#### 옵션 A: 온라인 변환 도구 사용
1. https://www.convertcsv.com/xlsx-to-json.htm 방문
2. Excel 파일 업로드
3. JSON 형식으로 변환
4. `airkorea-2025.json` 파일로 저장

#### 옵션 B: Python 스크립트 사용

```python
import pandas as pd
import json

# Excel 파일 읽기
df = pd.read_excel('airkorea_data.xlsx')

# JSON 형식으로 변환
data = []
for _, row in df.iterrows():
    data.append({
        "stationName": row['측정소명'],
        "lat": float(row['위도']),
        "lng": float(row['경도']),
        "pm25": int(row['초미세먼지']),
        "pm10": int(row['미세먼지']),
        "measurementTime": str(row['측정시간']) if '측정시간' in df.columns else None
    })

# JSON 파일로 저장
with open('airkorea-2025.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("변환 완료!")
```

#### 옵션 C: lib/airquality-local.ts 직접 수정

`lib/airquality-local.ts` 파일의 `mockSeoulStations` 배열을 Excel 데이터로 직접 교체:

```typescript
export const mockSeoulStations: AirQualityStation[] = [
  {
    stationName: '종로구',
    lat: 37.5720,
    lng: 126.9794,
    pm25: 28,
    pm10: 45,
    measurementTime: '2025-10-11 12:00',
  },
  // Excel 데이터를 여기에 추가...
];
```

### 3. 파일 배치

변환된 JSON 파일을 다음 위치에 저장:
```
green_path/
└── public/
    └── data/
        └── airkorea-2025.json
```

### 4. 코드 업데이트 (선택사항)

JSON 파일을 사용하려면 `lib/airquality-local.ts`의 `loadLocalAirQualityData()` 함수를 사용:

```typescript
// 앱 초기화 시 데이터 로드
const stations = await loadLocalAirQualityData('/data/airkorea-2025.json');
```

## 현재 작동 방식

시스템은 다음 순서로 데이터를 찾습니다:

1. **로컬 데이터 우선**: `lib/airquality-local.ts`의 `mockSeoulStations` 배열
2. **공공 API**: AirKorea API (data.go.kr)
3. **폴백 데이터**: 하드코딩된 기본값

## 데이터 소스 확인

브라우저 개발자 도구의 Network 탭에서 `/api/airquality` 응답을 확인:

```json
{
  "station": "강남구",
  "pm25": 32,
  "pm10": 48,
  "grade": "moderate",
  "timestamp": "2025-10-11 12:00",
  "_source": "local_data"  // ← 데이터 출처
}
```

`_source` 값:
- `local_data`: 로컬 Excel/JSON 데이터 사용 ✅
- `airkorea_api`: 실제 공공 API 사용
- `mock`: 폴백 데이터 사용

## PM2.5 등급 기준 (한국 기준)

| PM2.5 농도 (㎍/m³) | 등급 | 색상 |
|-------------------|------|------|
| 0-15 | 좋음 (good) | 🟢 |
| 16-35 | 보통 (moderate) | 🟡 |
| 36-75 | 나쁨 (unhealthy) | 🟠 |
| 76+ | 매우 나쁨 (very_unhealthy) | 🔴 |

## 문제 해결

### Q: 데이터가 적용되지 않아요
A: 다음을 확인하세요:
1. JSON 파일이 `public/data/` 폴더에 있는지
2. JSON 형식이 올바른지 (온라인 JSON validator 사용)
3. 개발 서버를 재시작했는지 (`npm run dev`)

### Q: 측정소 이름이 표시되지 않아요
A: JSON의 필드명이 정확한지 확인하세요 (`stationName`, `lat`, `lng`, `pm25`, `pm10`)

### Q: Excel 파일 샘플이 필요해요
A: 다음 구조를 참고하세요:

```
측정소명 | 위도    | 경도     | 초미세먼지 | 미세먼지
종로구   | 37.5720 | 126.9794 | 28        | 45
강남구   | 37.4979 | 127.0276 | 32        | 48
```

## 추가 지원

문제가 계속되면 콘솔 로그를 확인하세요:
- 브라우저 개발자 도구 → Console 탭
- `Using local air quality data from station: [측정소명]` 메시지 확인
