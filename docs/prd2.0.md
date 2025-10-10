네, 알겠습니다. 기존 PRD를 기반으로 실제 개발팀이 즉시 프로토타입 개발에 착수할 수 있도록, 기능 정의, 사용자 스토리, 기술적 요구사항, 데이터 모델 등을 대폭 강화하고 구체화한 **제품 요구 문서(PRD) 2.0**을 작성해 드리겠습니다.

-----

## 제품 요구 문서 (PRD) 2.0: Green Path

| **문서 버전** | **작성일** | **작성자** | **상태** |
| :--- | :--- | :--- | :--- |
| 2.0 | 2025-10-10 | (Award-Winning Writer) | For Development |

### 1\. 개요 (Overview)

#### 1.1. 제품 비전

도시민의 일상 속 걷기 경험을 '건강'과 '쾌적함'이라는 새로운 가치로 재정의하여, 시민 스스로 더 나은 환경을 선택하고 건강한 삶을 영위하도록 돕는 최고의 생태 경로 내비게이션 서비스가 된다.

#### 1.2. 문제 정의 및 해결 가설

  * **문제:** 기존 도보 내비게이션은 '최단 시간/거리'만을 기준으로 경로를 제공하여, 사용자를 미세먼지, 소음, 녹지 부족 등 건강에 해로운 환경에 무방비로 노출시킨다.
  * **가설:** 사용자에게 실시간 환경 데이터를 기반으로 한 '맑은 공기 길', '녹색 길'과 같은 대안 경로를 직관적으로 비교/제시한다면, 사용자는 약간의 시간/거리를 더 투자하더라도 더 건강하고 쾌적한 경로를 선택할 것이다.

#### 1.3. 대상 사용자 (Persona)

  * **주요 페르소나:** 김민준 (35세, IT 회사원, 5세 딸 아빠)
      * **Needs:** 아이의 건강을 생각해 미세먼지 노출을 최소화하고 싶다. 주말이 아니더라도 일상에서 잠시나마 자연을 느끼며 걷고 싶다.
      * **Pain Points:** 퇴근길은 항상 자동차 매연과 소음으로 가득하다. 어떤 길이 더 쾌적한지 알 방법이 없어 늘 다니던 길로만 다닌다.

#### 1.4. 성공 지표 (Success Metrics)

  * **채택률 (Adoption):** 경로 탐색 세션 중 30% 이상에서 사용자가 '표준 경로'가 아닌 '에코 경로(맑은 공기/녹색 길)'를 최종 선택한다.
  * **과업 성공률 (Task Success):** 사용자의 95%가 1분 이내에 출발지/목적지 설정부터 경로 비교 결과 확인까지의 과업을 성공적으로 완료한다.
  * **성능 (Performance):** 경로 탐색 요청 후 8초 이내에 3가지 경로 옵션과 비교 데이터가 모두 화면에 렌더링된다.

-----

### 2\. 기능 요구사항 및 사용자 스토리 (Features & User Stories)

#### Epic 1: 경로 탐색 설정

| ID | 사용자 스토리 (User Story) | 우선순위 | 수용 조건 (Acceptance Criteria) |
| :--- | :--- | :--- | :--- |
| **F-1.1** | **As a user,** I want to see a familiar map interface when I open the app, **so that** I can immediately understand how to use it. | P1 | 1. 앱 실행 시, 현재 내 위치를 중심으로 한 Naver Map이 로딩된다.<br>2. 지도 확대/축소/이동이 부드럽게 작동한다. |
| **F-1.2** | **As a user,** I want to easily input my start and end points, **so that** I can quickly search for a route. | P1 | 1. 출발지/목적지 입력 필드에 3글자 이상 입력 시, Naver Maps API 기반의 장소 자동완성 목록이 표시된다.<br>2. 목록에서 장소를 선택하면 해당 위치에 마커가 표시되고 입력 필드가 채워진다.<br>3. 지도 위를 길게 눌러(Long Press) 출발지/목적지를 설정할 수 있다. |
| **F-1.3** | **As a user,** I want the 'Find Route' button to be activated only when all conditions are met, **so that** I don't make unnecessary requests. | P1 | 1. 출발지와 목적지가 모두 유효하게 설정되었을 때만 '경로 찾기' 버튼이 활성화된다.<br>2. 버튼 클릭 시, 로딩 인디케이터(e.g., 스피너)가 표시된다. |

#### Epic 2: AI 에코 경로 계산

| ID | 사용자 스토리 (User Story) | 우선순위 | 수용 조건 (Acceptance Criteria) |
| :--- | :--- | :--- | :--- |
| **F-2.1** | **As a developer,** I need to calculate a standard route, **so that** users have a baseline for comparison. | P1 | 1. Naver Maps Directions API를 호출하여 도보 기준 '최단 시간' 경로의 GeoJSON 데이터와 예상 시간/거리를 받아온다. |
| **F-2.2** | **As a health-conscious user,** I want to find a route that minimizes my exposure to air pollution, **so that** I can walk more safely on days with bad air quality. | P1 | 1. 백엔드는 AirKorea API에서 서울시 측정소별 실시간 PM2.5/PM10 데이터를 수집한다.<br>2. A\* 알고리즘의 Cost 함수(`Cost = w1*거리 + w2*대기오염 가중치`)를 사용하여 경로를 계산한다.<br>3. 계산된 경로의 GeoJSON 데이터, 예상 시간/거리, 그리고 표준 경로 대비 예상 미세먼지 감소율(%)을 반환한다. |
| **F-2.3** | **As a nature-loving user,** I want to find a route that passes through parks and green spaces, **so that** I can feel refreshed while walking. | P1 | 1. 백엔드는 Supabase DB(PostGIS)에서 경로 주변의 공원/녹지 GIS 데이터를 쿼리한다.<br>2. A\* 알고리즘의 Cost 함수(`Cost = w1*거리 - w3*녹지 가중치`)를 사용하여 경로를 계산한다.<br>3. 계산된 경로의 GeoJSON 데이터, 예상 시간/거리, 그리고 전체 경로 중 녹지를 통과하는 비율(%)을 반환한다. |

#### Epic 3: 경로 시각화 및 의사결정 지원

| ID | 사용자 스토리 (User Story) | 우선순위 | 수용 조건 (Acceptance Criteria) |
| :--- | :--- | :--- | :--- |
| **F-3.1** | **As a user,** I want to see all route options on the map at once, **so that** I can intuitively compare their paths. | P1 | 1. 3가지 경로(표준, 맑은 공기, 녹색)가 각각 회색, 파란색, 녹색의 폴리라인으로 지도 위에 동시에 렌더링된다.<br>2. 각 경로의 출발/도착 지점에는 마커가 표시된다. |
| **F-3.2** | **As a user,** I want to compare key information for each route at a glance, **so that** I can make a quick and informed decision. | P1 | 1. 화면 하단에 3개의 경로 비교 카드가 슬라이드 가능한 형태로 표시된다.<br>2. 각 카드에는 경로명, 예상 시간, 총 거리, 핵심 지표(예: 미세먼지 -30%, 녹지 비율 75%)가 명확히 표시된다.<br>3. '표준 경로' 카드를 기준으로 시간 차이(예: +6분)가 다른 카드에 표시된다. |
| **F-3.3** | **As a user,** I want a simple, friendly explanation of each route's benefits, **so that** I can easily understand the trade-offs. | P1 | 1. 경로 카드를 선택하면, Claude Sonnet 4 API가 생성한 자연어 요약문이 카드 내에 표시된다.<br>2. 요약문은 표준 경로와 비교하여 핵심 장점을 강조해야 한다. (예: "6분 더 걸리지만, 상쾌한 공원길을 따라 걸으며 스트레스를 해소할 수 있어요.") |
| **F-3.4** | **As a user,** I want to see the environmental data on the map, **so that** I can understand why the AI recommended a particular route. | P2 | 1. 지도 위에 데이터 레이어 토글 버튼(대기질, 녹지)을 제공한다.<br>2. '대기질' 활성화 시, 측정소 데이터를 보간(interpolation)하여 반투명 히트맵을 지도에 오버레이한다.<br>3. '녹지' 활성화 시, Supabase의 공원 데이터를 반투명 녹색 폴리곤으로 지도에 오버레이한다. |

-----

### 3\. 시스템 설계 및 기술 명세 (System Design & Tech Specs)

#### 3.1. 데이터 모델 (Supabase Schema)

  * **Table: `parks_seoul`**
      * `id` (int, PK): 고유 ID
      * `park_name` (text): 공원 이름
      * `geom` (geometry, PostGIS type): 공원 경계 폴리곤 데이터 (GeoJSON에서 변환)
      * `area_sqm` (float): 면적 (m²)
      * *Index:* `geom` 필드에 공간 인덱스(GIST)를 생성하여 빠른 공간 쿼리를 보장한다.

#### 3.2. API 엔드포인트 명세

  * **Endpoint: `POST /api/routes`**
      * **Description:** 출발지/목적지 좌표를 받아 3가지 경로 옵션을 계산하여 반환한다.
      * **Request Body:**
        ```json
        {
          "start": { "lat": 37.4979, "lng": 127.0276 },
          "end": { "lat": 37.5172, "lng": 127.0473 }
        }
        ```
      * **Success Response (200 OK):**
        ```json
        {
          "standard": {
            "path": { "type": "LineString", "coordinates": [...] },
            "duration_min": 20,
            "distance_km": 1.5
          },
          "clear_air": {
            "path": { "type": "LineString", "coordinates": [...] },
            "duration_min": 22,
            "distance_km": 1.6,
            "pm_reduction_pct": 25.0
          },
          "green": {
            "path": { "type": "LineString", "coordinates": [...] },
            "duration_min": 26,
            "distance_km": 1.8,
            "green_ratio_pct": 75.0
          }
        }
        ```
      * **Error Handling:**
          * `400 Bad Request`: 입력 좌표가 유효하지 않을 경우.
          * `503 Service Unavailable`: 외부 API(Naver, AirKorea) 호출 실패 시.

#### 3.3. AI 모델 상세 로직

  * **A\* 알고리즘 Cost 함수 상세:**

      * `Cost(node1, node2) = (w_dist * distance) + (w_air * air_penalty) - (w_green * green_bonus)`
      * `distance`: 두 노드(교차로) 사이의 실제 거리.
      * `air_penalty`: 해당 구간이 속한 지역의 PM2.5 농도를 0-1 스케일로 정규화한 값. (값이 높을수록 비용 증가)
      * `green_bonus`: 해당 구간이 공원 폴리곤 내부에 있을 경우 1, 아닐 경우 0. (값이 높을수록 비용 감소)
      * `w_dist`, `w_air`, `w_green`: 각 요소의 중요도를 조절하는 가중치. 프로토타입에서는 `w_dist=1.0`, `w_air=0.5`, `w_green=0.8` 과 같이 설정하여 테스트한다.

  * **Claude Sonnet 4 API 프롬프트 엔지니어링:**

      * **Role:** "You are 'Green Path', a friendly and helpful AI assistant for urban walkers. Your goal is to explain the benefits of a healthier route in a simple, encouraging, and concise way."
      * **Prompt:**
        ```
        A user is comparing walking routes.
        - Standard Route: {duration_min} minutes, {distance_km} km.
        - Selected '{route_name}': {selected_duration_min} minutes, {selected_distance_km} km.
        - Key benefit: {benefit_metric} (e.g., "25% less fine dust exposure" or "passes through 75% green space").

        Based on this, generate a one-sentence summary for the selected route. Highlight the trade-off (extra time) and the main benefit. Use a friendly and positive tone.
        ```

-----

### 4\. 비기능 요구사항 (Non-Functional Requirements)

| 구분 | 요구사항 |
| :--- | :--- |
| **성능 (Performance)** | - API 응답 시간: `POST /api/routes` 요청은 평균 5초, 최대 8초 이내에 응답해야 한다.<br>- 프론트엔드 로딩: 초기 앱 로딩은 3초 이내에 완료되어야 한다. |
| **확장성 (Scalability)** | - 백엔드 로직은 Vercel의 서버리스 함수를 기반으로 하므로, 트래픽 증가에 따라 자동으로 확장/축소되어야 한다.<br>- 서비스 지역을 서울시에서 다른 광역시로 확장할 경우, GIS 데이터만 교체하면 주요 로직이 재사용 가능하도록 설계한다. |
| **보안 (Security)** | - 모든 API 통신은 HTTPS를 통해 암호화되어야 한다.<br>- 외부 API Key(Naver, Claude 등)는 환경 변수로 관리하며, 클라이언트 코드에 노출되지 않도록 한다. |
| **안정성 (Reliability)** | - AirKorea API 장애 시, '맑은 공기 길' 옵션은 비활성화하고 사용자에게 "현재 대기질 정보를 가져올 수 없습니다."라는 메시지를 표시한다.<br>- Naver Maps API 장애 시, 서비스 전체가 중단됨을 알리는 점검 페이지를 표시한다. |

-----

### 5\. 프로토타입 범위 및 향후 계획 (Scope & Future Roadmap)

#### 5.1. MVP (공모전 프로토타입) 범위

  * 위에 명시된 모든 P1 우선순위 기능.
  * **이동 수단:** 도보 전용.
  * **서비스 지역:** 서울특별시 한정.
  * **제외:** 사용자 로그인, 경로 저장, 턴바이턴 내비게이션, '조용한 길' 옵션.

#### 5.2. V2.0 (향후 계획)

  * **'조용한 길' 옵션 추가:** 소음 공해 데이터를 활용한 경로 탐색 기능.
  * **이동 수단 확장:** 자전거 경로 지원.
  * **개인화 기능:** 사용자의 선호도(시간 vs 건강)에 따라 경로 추천 가중치 조절 기능.
  * **커뮤니티 기능:** 사용자가 직접 '나만의 쾌적한 길'을 등록하고 공유하는 기능.