import type { AuthSession, SessionUser } from '@/types/auth.types'
import { getCmsEnv } from '@/lib/cms-env'

// 미들웨어(edge)와 서버 컴포넌트·액션이 함께 쓰는 쿠키 규칙.
// 미들웨어는 react-server 조건으로 번들되지 않아 'server-only'를 import하면 안 되므로 여기 분리한다.

export const COOKIE = {
  access: 'st_at',
  refresh: 'st_rt',
  expiresAt: 'st_exp',
  user: 'st_user',
} as const

// refresh token 수명(Supabase 기본: 사용 전까지 무기한)과 별개로 브라우저 보관 기간을 둔다
const MAX_AGE = 60 * 60 * 24 * 30

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: MAX_AGE,
}

/** 쿠키에 쓸 [이름, 값] 목록. user는 헤더 표시용(email·role)일 뿐 권한 판단에 쓰지 않는다 */
export function sessionCookieEntries(session: AuthSession): [string, string][] {
  return [
    [COOKIE.access, session.access_token],
    [COOKIE.refresh, session.refresh_token],
    [COOKIE.expiresAt, String(session.expires_at)],
    [COOKIE.user, JSON.stringify(session.user)],
  ]
}

export function parseSessionUser(raw: string | undefined): SessionUser | null {
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value === 'object' && value !== null && 'id' in value && 'role' in value) {
      return value as SessionUser
    }
  } catch {
    // 손상된 쿠키는 비로그인으로 취급
  }
  return null
}

/** 만료 60초 전부터 갱신 대상으로 본다 (요청 처리 중 만료되는 걸 피하려고) */
export function isExpiringSoon(expiresAt: string | undefined): boolean {
  const exp = Number(expiresAt)
  return !Number.isFinite(exp) || exp - 60 <= Math.floor(Date.now() / 1000)
}

/** 실제로 만료됐는지 (갱신 실패 시 아직 쓸 수 있는 토큰인지 판단할 때) */
export function isExpired(expiresAt: string | undefined): boolean {
  const exp = Number(expiresAt)
  return !Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000)
}

/** cms.api POST /api/v1/auth/refresh. 미들웨어에서도 쓰므로 cms-api.ts(server-only)를 거치지 않는다 */
export async function refreshSession(refreshToken: string): Promise<AuthSession | null> {
  const env = getCmsEnv()
  if (!env) return null
  const { url, key } = env
  try {
    const res = await fetch(`${url}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'X-API-Key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
    })
    if (!res.ok) return null
    const json = (await res.json()) as { data: AuthSession }
    return json.data
  } catch {
    return null
  }
}
