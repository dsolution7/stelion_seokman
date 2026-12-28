import type { AnswerValue, FormAnswer, ResponseStatus } from '@/types/form.types'

// 라벨·색은 cms.api 관리자 /responses 화면과 맞춘다. 응답 표·상세가 함께 쓰는 표시 규칙 (클라이언트에서도 import하므로 server-only를 넣지 않는다)

export const RESPONSE_STATUS_LABELS: Record<ResponseStatus, string> = {
  submitted: '접수',
  paid: '결제완료',
  confirmed: '확정',
  cancelled: '취소',
}

export const RESPONSE_STATUS_DOT: Record<ResponseStatus, string> = {
  submitted: 'bg-zinc-400',
  paid: 'bg-sky-500',
  confirmed: 'bg-emerald-500',
  cancelled: 'bg-red-500',
}

/** 한 페이지에 보여 줄 응답 수. cms.api 상한은 50 */
export const RESPONSES_PAGE_SIZE = 20

export function formatAnswer(value: AnswerValue | undefined): string {
  if (value === undefined) return ''
  if (typeof value === 'boolean') return value ? '동의' : '미동의'
  if (Array.isArray(value)) return value.join(', ')
  return value
}

/** 질문 id로 답을 찾는다. 응답하지 않은(빈) 항목은 저장되지 않으므로 없을 수 있다 */
export function findAnswer(answers: FormAnswer[], fieldId: string) {
  return answers.find((a) => a.fieldId === fieldId)
}
