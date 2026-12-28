import { NextResponse, type NextRequest } from 'next/server'
import { COOKIE, cookieOptions, isExpiringSoon, refreshSession, sessionCookieEntries } from '@/lib/auth/cookies'

// /dashboard 화면 진입 게이트. UX용 1차 차단일 뿐이고, 실제 권한 경계는
// cms.api가 Bearer 토큰을 Supabase에 검증하는 verifyBearer()다.
export async function middleware(request: NextRequest) {
  const accessToken = request.cookies.get(COOKIE.access)?.value
  const refreshToken = request.cookies.get(COOKIE.refresh)?.value

  if (!accessToken || !refreshToken) return toLogin(request)
  if (!isExpiringSoon(request.cookies.get(COOKIE.expiresAt)?.value)) return NextResponse.next()

  const session = await refreshSession(refreshToken)
  if (!session) return toLogin(request)

  // 이번 요청을 처리할 서버 컴포넌트도 새 토큰을 읽도록 요청 쿠키까지 갈아 끼운다
  const entries = sessionCookieEntries(session)
  for (const [name, value] of entries) request.cookies.set(name, value)
  const response = NextResponse.next({ request: { headers: request.headers } })
  for (const [name, value] of entries) response.cookies.set(name, value, cookieOptions)
  return response
}

function toLogin(request: NextRequest) {
  const url = request.nextUrl.clone()
  url.pathname = '/login'
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`
  const response = NextResponse.redirect(url)
  for (const name of Object.values(COOKIE)) response.cookies.delete(name)
  return response
}

// 공개 프로필(/)·공개 폼(/f/*)에는 걸리지 않게 대시보드만 매칭한다
export const config = {
  matcher: ['/dashboard/:path*'],
}
