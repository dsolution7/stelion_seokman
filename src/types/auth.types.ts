// cms.api POST /api/v1/auth/login·refresh 응답(data)과 같은 형태
export type BuilderRole = 'admin' | 'client'

export interface SessionUser {
  id: string
  email: string | null
  role: BuilderRole
}

export interface AuthSession {
  access_token: string
  refresh_token: string
  /** unix seconds */
  expires_at: number
  user: SessionUser
}

export interface LoginCredentials {
  email: string
  password: string
}

// cms.api GET/PATCH /api/v1/profile 응답(data)
export interface Profile {
  email: string
  full_name: string | null
  avatar_url: string | null
}
