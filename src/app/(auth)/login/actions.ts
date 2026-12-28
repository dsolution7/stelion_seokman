'use server'

import { redirect } from 'next/navigation'
import { CmsApiError, cmsFetch } from '@/lib/cms-api'
import { clearSession, getSession, setSession } from '@/lib/auth/session'
import { loginSchema } from '@/lib/auth/schema'
import type { ApiResponse } from '@/types/api.types'
import type { AuthSession, LoginCredentials } from '@/types/auth.types'

/** open redirect 방지: 대시보드 내부 경로만 허용 */
function safeNext(next: string | null | undefined) {
  return next && /^\/dashboard(\/|$)/.test(next) && !next.startsWith('//') ? next : '/dashboard/forms'
}

export async function loginAction(values: LoginCredentials, next?: string): Promise<{ error: string }> {
  const parsed = loginSchema.safeParse(values)
  if (!parsed.success) return { error: '이메일과 비밀번호를 확인해주세요.' }

  try {
    const { data } = await cmsFetch<ApiResponse<AuthSession>>('/api/v1/auth/login', {
      method: 'POST',
      body: parsed.data,
    })
    setSession(data)
  } catch (err) {
    if (err instanceof CmsApiError && (err.status === 401 || err.status === 403 || err.status === 400)) {
      return { error: err.message }
    }
    console.error('[login]', err)
    return { error: '로그인 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.' }
  }
  // redirect는 throw로 동작하므로 try 바깥에서 호출한다
  redirect(safeNext(next))
}

export async function logoutAction() {
  const session = getSession()
  if (session) {
    await cmsFetch('/api/v1/auth/logout', { method: 'POST', token: session.accessToken }).catch(() => {})
  }
  clearSession()
  redirect('/login')
}
