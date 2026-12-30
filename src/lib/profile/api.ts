import 'server-only'
import { CmsApiError } from '@/lib/cms-api'
import { ownerFetch } from '@/lib/forms/api'
import type { ApiResponse } from '@/types/api.types'
import type { Profile } from '@/types/auth.types'

export async function getProfile() {
  const { data } = await ownerFetch<ApiResponse<Profile>>('/api/v1/profile')
  return data
}

/** 레이아웃용. 프로필을 못 불러와도 화면은 떠야 하므로 cms.api 오류는 null로 바꾼다 (세션 만료 redirect는 그대로 전파) */
export async function getProfileOrNull() {
  try {
    return await getProfile()
  } catch (err) {
    if (err instanceof CmsApiError) return null
    throw err
  }
}

export async function updateProfileName(fullName: string) {
  const { data } = await ownerFetch<ApiResponse<Profile>>('/api/v1/profile', {
    method: 'PATCH',
    body: { full_name: fullName },
  })
  return data
}

export async function uploadAvatar(image: string) {
  const { data } = await ownerFetch<ApiResponse<Profile>>('/api/v1/profile/avatar', {
    method: 'PUT',
    body: { image },
  })
  return data
}

export async function deleteAvatar() {
  const { data } = await ownerFetch<ApiResponse<Profile>>('/api/v1/profile/avatar', { method: 'DELETE' })
  return data
}
