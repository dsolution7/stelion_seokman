import type { FormFieldType } from '@/types/form.types'

// 빌더(타입 선택)와 공개 렌더러가 같은 분류를 쓰도록 한 곳에 둔다
export const FIELD_TYPE_LABELS: Record<FormFieldType, string> = {
  short_text: '단답형',
  long_text: '장문형',
  radio: '객관식 (하나 선택)',
  checkbox: '체크박스 (여러 개 선택)',
  dropdown: '드롭다운',
  date: '날짜',
  phone: '전화번호',
  email: '이메일',
  consent: '동의 체크',
  file: '파일 업로드',
  section: '구분 제목',
  image: '이미지',
}

/** 빌더에서 고를 수 있는 타입. file은 업로드 API가 없어 제외한다 */
export const BUILDER_FIELD_TYPES: FormFieldType[] = [
  'short_text',
  'long_text',
  'radio',
  'checkbox',
  'dropdown',
  'date',
  'phone',
  'email',
  'consent',
  'section',
  'image',
]

export const OPTION_TYPES: readonly FormFieldType[] = ['radio', 'checkbox', 'dropdown']
/** 응답값이 없는 표시용 블록 */
export const NON_INPUT_TYPES: readonly FormFieldType[] = ['section', 'image']

export const hasOptions = (type: FormFieldType) => OPTION_TYPES.includes(type)
export const isInputField = (type: FormFieldType) => !NON_INPUT_TYPES.includes(type)
