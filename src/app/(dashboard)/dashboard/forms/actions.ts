'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { CmsApiError } from '@/lib/cms-api'
import { createForm, deleteForm, getForm, updateForm, updateResponse, type FormInput } from '@/lib/forms/api'
import { generateSlug } from '@/lib/forms/schema'
import { getFormTemplate } from '@/lib/forms/templates'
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
 * "새 폼": 템플릿을 고르면 그 질문을 채워서, 아니면 빈 폼으로 만든다. 만드는 즉시 랜덤 slug로 저장해 고유 URL을 확정한다.
 * slug가 이미 쓰이고 있으면(409 SLUG_TAKEN) 새로 뽑아 최대 3번 시도한다.
 * 성공하면 편집 화면으로 redirect하므로 실패할 때만 결과를 돌려준다(화면에서 토스트로 알린다).
 */
export async function createFormAction(templateId?: string): Promise<ActionResult> {
  // 모르는 id는 빈 폼으로 만든다 (클라이언트가 보낸 값이라 신뢰하지 않는다)
  const template = templateId ? getFormTemplate(templateId) : undefined
  let created: Form | null = null
  for (let attempt = 0; attempt < 3 && !created; attempt++) {
    try {
      created = await createForm({
        slug: generateSlug(),
        title: template?.title ?? '제목 없는 폼',
        fields: template?.buildFields() ?? [],
        status: 'draft',
      })
    } catch (err) {
      if (err instanceof CmsApiError && err.code === 'SLUG_TAKEN') continue
      return toFailure(err)
    }
  }
  if (!created) return { ok: false, error: '고유 주소를 만들지 못했습니다. 다시 시도해주세요.', code: 'SLUG_TAKEN' }
  revalidatePath('/dashboard/forms/list')
  redirect(`/dashboard/forms/${created.id}`)
}

/**
 * "폼 복사": 저장된 질문·설정을 그대로 가져와 초안으로 만든다. 응답은 복사하지 않고 slug는 새로 뽑는다.
 * 질문 id는 응답 fieldId와 이어지지만 응답이 폼 단위로 쌓이므로 그대로 써도 겹치지 않는다.
 * 성공하면 복사본 편집 화면으로 redirect한다.
 */
export async function duplicateFormAction(id: string): Promise<ActionResult> {
  let created: Form | null = null
  try {
    const source = await getForm(id)
    if (!source) return { ok: false, error: '폼을 찾을 수 없습니다.' }
    for (let attempt = 0; attempt < 3 && !created; attempt++) {
      try {
        created = await createForm({
          slug: generateSlug(),
          title: `${source.title} (복사본)`,
          description: source.description,
          fields: source.fields,
          max_responses: source.max_responses,
          // 지난 마감 일시를 가져오면 복사본이 만들자마자 닫히므로 제외한다
          close_at: null,
          success_message: source.success_message,
          status: 'draft',
        })
      } catch (err) {
        if (err instanceof CmsApiError && err.code === 'SLUG_TAKEN') continue
        throw err
      }
    }
  } catch (err) {
    return toFailure(err)
  }
  if (!created) return { ok: false, error: '고유 주소를 만들지 못했습니다. 다시 시도해주세요.', code: 'SLUG_TAKEN' }
  revalidatePath('/dashboard/forms/list')
  redirect(`/dashboard/forms/${created.id}`)
}

export async function updateFormAction(id: string, patch: Partial<FormInput>): Promise<ActionResult<Form>> {
  try {
    const form = await updateForm(id, patch)
    revalidatePath('/dashboard/forms/list')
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
  revalidatePath('/dashboard/forms/list')
  redirect('/dashboard/forms/list')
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
