import type { FormStatus } from '@/types/form.types'

export const FORM_STATUS_LABELS: Record<FormStatus, string> = {
  draft: '초안',
  published: '게시 중',
  closed: '마감',
}

// 테마 토큰이 무채색뿐이라 상태 구분은 점 색으로만 준다 (Badge 자체는 outline 하나로 통일)
export const FORM_STATUS_DOT: Record<FormStatus, string> = {
  draft: 'bg-zinc-400',
  published: 'bg-emerald-500',
  closed: 'bg-amber-500',
}

export const FORM_STATUS_HINTS: Record<FormStatus, string> = {
  draft: '아직 공개되지 않았습니다. 링크로 들어와도 폼이 보이지 않습니다.',
  published: '링크를 가진 누구나 응답할 수 있습니다.',
  closed: '링크로 들어오면 마감 안내가 보입니다.',
}
