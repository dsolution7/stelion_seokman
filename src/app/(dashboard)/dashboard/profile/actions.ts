'use server'

import { revalidatePath } from 'next/cache'
import { CmsApiError } from '@/lib/cms-api'
import { deleteAvatar, updateProfileName, uploadAvatar } from '@/lib/profile/api'
import type { Profile } from '@/types/auth.types'

export type SaveProfileResult = { ok: true; data: Profile } | { ok: false; error: string }

export type AvatarChange = { kind: 'keep' } | { kind: 'remove' } | { kind: 'new'; dataUrl: string }

/** redirect()는 NEXT_REDIRECT 에러를 throw해 동작한다 (세션 만료 시 ownerFetch → /api/auth/expire) */
function isRedirectError(err: unknown) {
  return typeof err === 'object' && err !== null && 'digest' in err && String(err.digest).startsWith('NEXT_REDIRECT')
}

/** 이름과 프로필 이미지를 한 번에 저장한다. 이메일·역할은 바꿀 수 없어 받지 않는다 */
export async function saveProfileAction(name: string, avatar: AvatarChange): Promise<SaveProfileResult> {
  try {
    let profile = await updateProfileName(name)
    if (avatar.kind === 'new') profile = await uploadAvatar(avatar.dataUrl)
    else if (avatar.kind === 'remove') profile = await deleteAvatar()
    // 사이드바의 이름·사진도 같이 바뀌어야 하므로 대시보드 전체 레이아웃을 갱신한다
    revalidatePath('/dashboard', 'layout')
    return { ok: true, data: profile }
  } catch (err) {
    // 실패 결과로 바꾸면 로그인 이동이 막히므로 Next가 처리하게 다시 던진다
    if (isRedirectError(err)) throw err
    if (err instanceof CmsApiError && err.status < 500) return { ok: false, error: err.message }
    console.error('[profile action]', err)
    return { ok: false, error: '저장 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.' }
  }
}
