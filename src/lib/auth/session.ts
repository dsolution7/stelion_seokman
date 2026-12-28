import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import type { AuthSession, SessionUser } from '@/types/auth.types'
import { COOKIE, cookieOptions, parseSessionUser, sessionCookieEntries } from '@/lib/auth/cookies'

export interface CurrentSession {
  accessToken: string
  user: SessionUser
}

/** 서버 컴포넌트·액션용. 토큰 갱신은 미들웨어가 미리 해 두므로 여기선 읽기만 한다 */
export function getSession(): CurrentSession | null {
  const store = cookies()
  const accessToken = store.get(COOKIE.access)?.value
  const user = parseSessionUser(store.get(COOKIE.user)?.value)
  if (!accessToken || !user) return null
  return { accessToken, user }
}

/** 세션이 없으면 로그인으로 보낸다. 미들웨어를 우회한 경로(Server Action 등)의 안전망 */
export function requireSession(): CurrentSession {
  const session = getSession()
  if (!session) redirect('/login')
  return session
}

/** Server Action·Route Handler에서만 호출 가능 (서버 컴포넌트에서는 쿠키를 쓸 수 없다) */
export function setSession(session: AuthSession) {
  const store = cookies()
  for (const [name, value] of sessionCookieEntries(session)) store.set(name, value, cookieOptions)
}

export function clearSession() {
  const store = cookies()
  for (const name of Object.values(COOKIE)) store.delete(name)
}
