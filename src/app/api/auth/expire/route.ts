import { NextResponse, type NextRequest } from 'next/server'
import { clearSession } from '@/lib/auth/session'

// cms.api가 토큰을 거부했을 때(다른 기기 로그아웃·권한 회수) 오는 곳.
// Server Component는 쿠키를 지울 수 없어서, 남은 쿠키를 여기서 지우지 않으면
// /login이 "로그인돼 있음"으로 보고 대시보드로 되돌려 보내 리다이렉트 루프가 생긴다.
export function GET(request: NextRequest) {
  clearSession()
  return NextResponse.redirect(new URL('/login', request.url))
}
