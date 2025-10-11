# 🔒 보안 가이드

## 환경 변수 보안

### ✅ 안전한 변수 (클라이언트 노출 가능)

이 변수들은 `NEXT_PUBLIC_` 접두사가 있어 브라우저에 노출됩니다:

```env
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID=your_client_id
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

**왜 안전한가?**
- **Naver Maps Client ID**: 공개용 식별자이며, HTTP Referer로 도메인 제한 가능
- **Supabase Anon Key**: Row Level Security (RLS)로 보호되는 공개 키

### ⚠️ 비밀 변수 (절대 노출 금지)

이 변수들은 `NEXT_PUBLIC_` 접두사가 **없어야** 하며, 서버 사이드에서만 사용됩니다:

```env
NAVER_MAP_CLIENT_SECRET=your_secret
ANTHROPIC_API_KEY=your_api_key
AIRKOREA_API_KEY=your_api_key
```

**보호 방법:**
- ✅ `NEXT_PUBLIC_` 접두사 **사용하지 않기**
- ✅ API Routes에서만 사용
- ✅ `.env.local`은 `.gitignore`에 포함
- ✅ GitHub 등에 절대 커밋하지 않기

## 보안 체크리스트

### 배포 전 확인사항

- [ ] `.env.local` 파일이 `.gitignore`에 포함되어 있는가?
- [ ] 비밀 키들이 `NEXT_PUBLIC_` 접두사를 사용하지 않는가?
- [ ] Vercel/배포 플랫폼에 환경 변수를 별도로 설정했는가?
- [ ] Git history에 키가 노출된 적이 없는가?

### 키가 노출된 경우 대응

1. **즉시 해당 키를 폐기/재발급**
2. Git history에서 제거 (필요시 `git filter-branch` 사용)
3. `.gitignore` 재확인
4. 새 키로 환경 변수 업데이트

## Supabase RLS 설정

Supabase Anon Key는 공개되어도 안전하지만, **반드시 RLS (Row Level Security) 정책을 설정**해야 합니다:

```sql
-- 예시: parks_seoul 테이블 읽기 전용
ALTER TABLE parks_seoul ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON parks_seoul
  FOR SELECT
  TO public
  USING (true);
```

## Naver Maps API 보안

### HTTP Referer 설정

Naver Cloud Platform에서 **허용 도메인** 설정:
- 개발: `http://localhost:3000`
- 프로덕션: `https://your-domain.com`

### Rate Limiting

API 사용량 모니터링 및 제한 설정 권장

## Claude AI API 보안

- **절대 클라이언트에 노출하지 않기**
- API Routes (`/api/summary`)에서만 사용
- Rate limiting 고려

## 문의

보안 이슈 발견 시: [이메일 또는 이슈 트래커]
