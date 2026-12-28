// cms.api 응답 봉투. 에러는 { error, code? }로 온다
export interface ApiResponse<T = unknown> {
  data: T
}

export interface ApiErrorBody {
  error: string
  code?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}
