import { z } from 'zod'
import type { AnswerValue, FormField, SubmitAnswer } from '@/types/form.types'
import { isInputField } from '@/lib/forms/field-types'

// 공개 폼 입력 검증. 형식 규칙은 cms.api buildAnswers(src/libs/forms/validation.ts)와 맞추며,
// 화면에서 먼저 알려 주기 위한 것이고 최종 검증은 cms.api가 한다.

const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

export type AnswerValues = Record<string, AnswerValue>

/** 봇이 채우는 숨은 입력란 이름. 렌더러와 제출 프록시가 함께 쓴다 */
export const HONEYPOT_NAME = 'website'

// react-hook-form은 이름의 '.'을 중첩 경로로 해석하므로 필드 id 대신 순번 키를 쓴다
export const answerKey = (index: number) => `f${index}`

export function defaultAnswer(field: FormField): AnswerValue {
  if (field.type === 'checkbox') return []
  if (field.type === 'consent') return false
  return ''
}

function fieldSchema(field: FormField) {
  const required = field.required
  const text = (max: number, refine?: (v: string) => boolean, message?: string) =>
    z
      .string()
      .trim()
      .max(max, `${max}자 이하로 입력해주세요.`)
      .refine((v) => (required ? v.length > 0 : true), '필수 항목입니다.')
      .refine((v) => !v || !refine || refine(v), message)

  switch (field.type) {
    case 'short_text':
      return text(500)
    case 'long_text':
      return text(5000)
    case 'email':
      return text(254, (v) => z.email().safeParse(v).success, '이메일 형식이 아닙니다.')
    case 'phone':
      return text(20, (v) => PHONE_REGEX.test(v), '전화번호 형식이 아닙니다. (예: 010-1234-5678)')
    case 'date':
      return text(10, (v) => DATE_REGEX.test(v), '날짜를 선택해주세요.')
    case 'radio':
    case 'dropdown':
      return text(200, (v) => !!field.options?.includes(v), '선택지에서 골라주세요.')
    case 'checkbox':
      return z.array(z.string()).refine((v) => (required ? v.length > 0 : true), '하나 이상 선택해주세요.')
    case 'consent':
      return z.boolean().refine((v) => (required ? v : true), '동의가 필요합니다.')
    default:
      return z.any()
  }
}

export function buildAnswerSchema(fields: FormField[]) {
  return z.object(
    Object.fromEntries(fields.flatMap((f, i) => (isInputField(f.type) ? [[answerKey(i), fieldSchema(f)]] : [])))
  )
}

function isEmpty(value: AnswerValue) {
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return value === false
}

/** 빈 값은 보내지 않는다 (cms.api도 빈 값은 저장하지 않는다) */
export function toSubmitAnswers(fields: FormField[], values: AnswerValues): SubmitAnswer[] {
  return fields.flatMap((field, i) => {
    if (!isInputField(field.type)) return []
    const raw = values[answerKey(i)]
    if (raw === undefined || isEmpty(raw)) return []
    return [{ fieldId: field.id, value: typeof raw === 'string' ? raw.trim() : raw }]
  })
}
