// cms.api 접속 정보. cms-api.ts(server-only)와 미들웨어용 cookies.ts가 함께 쓴다.
// 미들웨어는 'server-only'를 import할 수 없어 이 파일에는 넣지 않는다. NEXT_PUBLIC_이 없어
// 클라이언트 번들에는 값이 들어가지 않는다.
export function getCmsEnv(): { url: string; key: string } | null {
  const url = process.env.CMS_API_URL
  const key = process.env.CMS_API_KEY
  if (!url || !key) return null
  return { url: url.replace(/\/$/, ''), key }
}
