import 'server-only'
import { redirect } from 'next/navigation'
import { CmsApiError, cmsFetch } from '@/lib/cms-api'
import { requireSession } from '@/lib/auth/session'
import type { ApiResponse, PaginatedResponse } from '@/types/api.types'
import type { Form, FormResponse, PublicForm, ResponseStatus, SubmitAnswer } from '@/types/form.types'

export type FormInput = Pick<Form, 'slug' | 'title' | 'fields' | 'status'> &
  Partial<Pick<Form, 'description' | 'max_responses' | 'close_at' | 'success_message'>>

/** 소유자 경로 공통: 세션 토큰을 붙이고, 토큰이 거부되면(만료·권한 회수) 쿠키를 지운 뒤 로그인으로 보낸다 */
export async function ownerFetch<T>(path: string, options: Parameters<typeof cmsFetch>[1] = {}): Promise<T> {
  const { accessToken } = requireSession()
  try {
    return await cmsFetch<T>(path, { ...options, token: accessToken })
  } catch (err) {
    if (err instanceof CmsApiError && (err.status === 401 || err.status === 403)) redirect('/api/auth/expire')
    throw err
  }
}

export async function listForms(page = 1, limit = 50) {
  return ownerFetch<PaginatedResponse<Form>>(`/api/v1/forms?page=${page}&limit=${limit}`)
}

// cms.api 한 페이지 상한이 50이라 끝까지 이어 받는다. 폭주를 막으려고 1000개에서 멈춘다
const ALL_FORMS_MAX_PAGES = 20

/** 소유자의 폼 전부 (최근 수정순). 목록 화면 집계·응답 화면 폼 선택용 */
export async function listAllForms() {
  const first = await listForms(1, 50)
  const forms = [...first.data]
  for (let page = 2; forms.length < first.total && page <= ALL_FORMS_MAX_PAGES; page++) {
    const { data } = await listForms(page, 50)
    if (data.length === 0) break
    forms.push(...data)
  }
  return { data: forms, total: first.total }
}

/** 남의 폼·없는 폼·잘못된 id는 null (화면에서 notFound 처리) */
export async function getForm(id: string): Promise<Form | null> {
  try {
    const { data } = await ownerFetch<ApiResponse<Form>>(`/api/v1/forms/${encodeURIComponent(id)}`)
    return data
  } catch (err) {
    if (err instanceof CmsApiError && (err.status === 404 || err.status === 400)) return null
    throw err
  }
}

export async function createForm(input: FormInput) {
  const { data } = await ownerFetch<ApiResponse<Form>>('/api/v1/forms', { method: 'POST', body: input })
  return data
}

export async function updateForm(id: string, patch: Partial<FormInput>) {
  const { data } = await ownerFetch<ApiResponse<Form>>(`/api/v1/forms/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: patch,
  })
  return data
}

export async function deleteForm(id: string) {
  await ownerFetch<void>(`/api/v1/forms/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export async function listResponses(formId: string, opts: { page: number; limit: number; status?: ResponseStatus }) {
  const params = new URLSearchParams({ page: String(opts.page), limit: String(opts.limit) })
  if (opts.status) params.set('status', opts.status)
  return ownerFetch<PaginatedResponse<FormResponse>>(`/api/v1/forms/${encodeURIComponent(formId)}/responses?${params}`)
}

export async function updateResponse(
  formId: string,
  responseId: string,
  patch: { status?: ResponseStatus; admin_memo?: string | null }
) {
  const { data } = await ownerFetch<ApiResponse<FormResponse>>(
    `/api/v1/forms/${encodeURIComponent(formId)}/responses/${encodeURIComponent(responseId)}`,
    { method: 'PATCH', body: patch }
  )
  return data
}

// ── 공개 경로: 로그인 없이 X-API-Key만 ──

export async function getPublicForm(slug: string): Promise<PublicForm | null> {
  try {
    const { data } = await cmsFetch<ApiResponse<PublicForm>>(`/api/v1/forms/slug/${encodeURIComponent(slug)}`)
    return data
  } catch (err) {
    if (err instanceof CmsApiError && err.status === 404) return null
    throw err
  }
}

export async function submitForm(slug: string, answers: SubmitAnswer[], userAgent: string | null) {
  const { data } = await cmsFetch<ApiResponse<{ id: string; success_message: string | null }>>(
    `/api/v1/forms/slug/${encodeURIComponent(slug)}/submit`,
    {
      method: 'POST',
      body: { answers },
      // cms.api가 응답에 저장하는 user_agent는 프록시(이 서버)가 아니라 실제 응답자 것이어야 한다
      headers: userAgent ? { 'User-Agent': userAgent } : undefined,
    }
  )
  return data
}
