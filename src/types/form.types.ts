// cms.api src/types/form.ts와 같은 형태를 유지한다 (응답을 그대로 받으므로)
export const FORM_FIELD_TYPES = [
  'short_text',
  'long_text',
  'radio',
  'checkbox',
  'dropdown',
  'date',
  'phone',
  'email',
  'consent',
  'file',
  'section',
  'image',
] as const
export type FormFieldType = (typeof FORM_FIELD_TYPES)[number]

export const FORM_STATUSES = ['draft', 'published', 'closed'] as const
export type FormStatus = (typeof FORM_STATUSES)[number]

export interface FormField {
  id: string
  type: FormFieldType
  label: string
  description?: string
  required: boolean
  options?: string[]
  imageUrl?: string
}

export interface Form {
  id: string
  slug: string
  title: string
  description: string | null
  fields: FormField[]
  status: FormStatus
  max_responses: number | null
  close_at: string | null
  success_message: string | null
  created_at: string
  updated_at: string
}

/** 공개 폼 조회(/forms/slug/{slug}) 응답 — 소유자·상태 등 내부 정보는 빠져 있다 */
export type PublicForm = Pick<
  Form,
  'id' | 'slug' | 'title' | 'description' | 'fields' | 'max_responses' | 'close_at' | 'success_message'
> & { is_open: boolean }

export type AnswerValue = string | boolean | string[]

export interface SubmitAnswer {
  fieldId: string
  value: AnswerValue
}

export const RESPONSE_STATUSES = ['submitted', 'paid', 'confirmed', 'cancelled'] as const
export type ResponseStatus = (typeof RESPONSE_STATUSES)[number]

/** 제출 시점의 라벨·타입이 함께 저장되어 폼을 나중에 고쳐도 과거 응답을 읽을 수 있다 */
export interface FormAnswer {
  fieldId: string
  label: string
  type: FormFieldType
  value: AnswerValue
}

export interface FormResponse {
  id: string
  form_id: string
  answers: FormAnswer[]
  status: ResponseStatus
  admin_memo: string | null
  user_agent: string | null
  created_at: string
  updated_at: string
}
