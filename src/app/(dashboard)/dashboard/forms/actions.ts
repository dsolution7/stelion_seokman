'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { CmsApiError } from '@/lib/cms-api'
import { createForm, deleteForm, updateForm, updateResponse, type FormInput } from '@/lib/forms/api'
import { generateSlug } from '@/lib/forms/schema'
import type { Form, FormResponse, ResponseStatus } from '@/types/form.types'

export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; error: string; code?: string }

/** redirect()는 NEXT_REDIRECT 에러를 throw해 동작한다 (세션 만료 시 ownerFetch → /api/auth/expire) */
function isRedirectError(err: unknown) {
  return typeof err === 'object' && err !== null && 'digest' in err && String(err.digest).startsWith('NEXT_REDIRECT')
}

function toFailure(err: unknown): { ok: false; error: string; code?: string } {
  // 실패 결과로 바꾸면 로그인 이동이 막히므로 Next가 처리하게 다시 던진다
  if (isRedirectError(err)) throw err
  if (err instanceof CmsApiError && err.status < 500) return { ok: false, error: err.message, code: err.code }
  console.error('[forms action]', err)
  return { ok: false, error: '저장 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.' }
}

/**
 * "새 폼": 만드는 즉시 랜덤 slug로 저장해 고유 URL을 확정한다.
 * slug가 이미 쓰이고 있으면(409 SLUG_TAKEN) 새로 뽑아 최대 3번 시도한다.
 * 성공하면 편집 화면으로 redirect하므로 실패할 때만 결과를 돌려준다(화면에서 토스트로 알린다).
 */
export async function createFormAction(): Promise<ActionResult> {
  let created: Form | null = null
  for (let attempt = 0; attempt < 3 && !created; attempt++) {
    try {
      created = await createForm({ slug: generateSlug(), title: '제목 없는 폼', fields: [], status: 'draft' })
    } catch (err) {
      if (err instanceof CmsApiError && err.code === 'SLUG_TAKEN') continue
      return toFailure(err)
    }
  }
  if (!created) return { ok: false, error: '고유 주소를 만들지 못했습니다. 다시 시도해주세요.', code: 'SLUG_TAKEN' }
  revalidatePath('/dashboard/forms')
  redirect(`/dashboard/forms/${created.id}`)
}

export async function updateFormAction(id: string, patch: Partial<FormInput>): Promise<ActionResult<Form>> {
  try {
    const form = await updateForm(id, patch)
    revalidatePath('/dashboard/forms')
    revalidatePath(`/f/${form.slug}`)
    return { ok: true, data: form }
  } catch (err) {
    return toFailure(err)
  }
}

export async function deleteFormAction(id: string): Promise<ActionResult> {
  try {
    await deleteForm(id)
  } catch (err) {
    return toFailure(err)
  }
  revalidatePath('/dashboard/forms')
  redirect('/dashboard/forms')
}

export async function updateResponseAction(
  formId: string,
  responseId: string,
  patch: { status?: ResponseStatus; admin_memo?: string | null }
): Promise<ActionResult<FormResponse>> {
  try {
    const response = await updateResponse(formId, responseId, patch)
    revalidatePath('/dashboard/responses')
    return { ok: true, data: response }
  } catch (err) {
    return toFailure(err)
  }
}
