import 'server-only'
import type { ApiErrorBody } from '@/types/api.types'

// cms.api 호출은 반드시 이 서버 전용 모듈을 거친다. CMS_API_KEY 하나로 폼 API가 열리므로
// 'server-only'로 클라이언트 번들에 섞여 들어가는 걸 빌드 단계에서 막는다.

export class CmsApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message)
  }
}

interface CmsFetchOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  /** 로그인 사용자의 access token. 소유자 경로(/forms, /forms/{id})는 필수 */
  token?: string
  headers?: Record<string, string>
}

function getEnv() {
  const url = process.env.CMS_API_URL
  const key = process.env.CMS_API_KEY
  if (!url || !key) throw new CmsApiError(500, 'CMS_API_URL/CMS_API_KEY가 설정되지 않았습니다.')
  return { url: url.replace(/\/$/, ''), key }
}

function isErrorBody(value: unknown): value is ApiErrorBody {
  return typeof value === 'object' && value !== null && typeof (value as ApiErrorBody).error === 'string'
}

/** path는 '/api/v1/...'. 204는 undefined를 돌려준다 */
export async function cmsFetch<T>(path: string, options: CmsFetchOptions = {}): Promise<T> {
  const { url, key } = getEnv()
  const headers: Record<string, string> = { 'X-API-Key': key, ...options.headers }
  if (options.token) headers.Authorization = `Bearer ${options.token}`
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(`${url}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: 'no-store',
    })
  } catch {
    throw new CmsApiError(502, '서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.')
  }

  if (res.status === 204) return undefined as T

  const json: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    if (isErrorBody(json)) throw new CmsApiError(res.status, json.error, json.code)
    throw new CmsApiError(res.status, '요청을 처리하지 못했습니다.')
  }
  return json as T
}
