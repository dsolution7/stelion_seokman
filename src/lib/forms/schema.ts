import { z } from 'zod'
import { FORM_FIELD_TYPES, type Form, type FormField } from '@/types/form.types'
import { hasOptions } from '@/lib/forms/field-types'

// 화면에서 먼저 막기 위한 검증. 최종 검증은 cms.api(src/libs/forms/validation.ts)가 하며,
// 길이·형식 제한은 그쪽 값과 맞춘다.

export const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{2,59}$/

const SLUG_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789'

/** 추측하기 어려운 8자 주소. 36^8 ≈ 2.8조 가지라 충돌은 드물고, 나면 cms.api가 409로 알려 준다 */
export function generateSlug(length = 8) {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  // 256 % 36 편향은 주소 용도에선 무시해도 된다
  return Array.from(bytes, (b) => SLUG_CHARS[b % SLUG_CHARS.length]).join('')
}

export const builderFieldSchema = z
  .object({
    id: z.string().min(1).max(64),
    type: z.enum(FORM_FIELD_TYPES),
    label: z.string().trim().min(1, '질문 제목을 입력해주세요.').max(200),
    description: z.string().max(1000).optional(),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1, '빈 선택지가 있습니다.').max(200)).max(50).optional(),
    imageUrl: z.string().max(2000).optional(),
  })
  .superRefine((f, ctx) => {
    if (hasOptions(f.type) && !f.options?.length) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: '선택지를 하나 이상 추가해주세요.' })
    }
    if (f.type === 'image' && !/^https:\/\/\S+$/.test(f.imageUrl ?? '')) {
      ctx.addIssue({ code: 'custom', path: ['imageUrl'], message: 'https:// 로 시작하는 이미지 주소를 입력해주세요.' })
    }
  })

export const builderSchema = z.object({
  title: z.string().trim().min(1, '폼 제목을 입력해주세요.').max(200),
  description: z.string().max(2000),
  slug: z.string().regex(SLUG_REGEX, '영소문자·숫자·하이픈 3~60자, 첫 글자는 영소문자나 숫자여야 합니다.'),
  fields: z.array(builderFieldSchema).max(100, '질문은 100개까지 만들 수 있습니다.'),
  max_responses: z.string().regex(/^(|[1-9]\d{0,6})$/, '1 이상의 숫자를 입력해주세요.'),
  close_at: z.string(),
  success_message: z.string().max(1000),
})

export type BuilderValues = z.infer<typeof builderSchema>

// 마감 일시는 한국 시간(KST, UTC+9 고정·서머타임 없음)으로 입력받는다. 브라우저 로컬 시간대를 쓰면
// 서버 렌더(UTC)와 클라이언트 렌더 값이 달라져 hydration이 어긋나고, 해외에서 열면 시각이 밀린다.
const KST_OFFSET_MS = 9 * 60 * 60_000

/** ISO → datetime-local 입력값(KST) */
function toKstInput(iso: string | null) {
  if (!iso) return ''
  return new Date(new Date(iso).getTime() + KST_OFFSET_MS).toISOString().slice(0, 16)
}

/** datetime-local 입력값(KST) → ISO */
function fromKstInput(value: string) {
  return new Date(`${value}:00+09:00`).toISOString()
}

export function formToBuilderValues(form: Form): BuilderValues {
  return {
    title: form.title,
    description: form.description ?? '',
    slug: form.slug,
    fields: form.fields,
    max_responses: form.max_responses ? String(form.max_responses) : '',
    close_at: toKstInput(form.close_at),
    success_message: form.success_message ?? '',
  }
}

/** 타입을 바꾼 뒤 남은 options·imageUrl, 빈 설명은 API로 보내지 않는다 */
function cleanField(field: FormField): FormField {
  const cleaned: FormField = { id: field.id, type: field.type, label: field.label.trim(), required: field.required }
  if (field.description?.trim()) cleaned.description = field.description.trim()
  if (hasOptions(field.type)) cleaned.options = (field.options ?? []).map((o) => o.trim())
  if (field.type === 'image') cleaned.imageUrl = field.imageUrl?.trim()
  // 표시용 블록은 필수일 수 없다
  if (field.type === 'section' || field.type === 'image') cleaned.required = false
  return cleaned
}

export function builderValuesToPatch(values: BuilderValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    slug: values.slug,
    fields: values.fields.map(cleanField),
    max_responses: values.max_responses ? Number(values.max_responses) : null,
    close_at: values.close_at ? fromKstInput(values.close_at) : null,
    success_message: values.success_message.trim() || null,
  }
}

export function newField(type: FormField['type']): FormField {
  return {
    id: crypto.randomUUID(),
    type,
    label: type === 'section' ? '새 구분' : type === 'image' ? '이미지' : '',
    required: false,
    ...(hasOptions(type) ? { options: ['옵션 1'] } : {}),
  }
}
