import type { FormField } from '@/types/form.types'
import { newField } from '@/lib/forms/schema'

export interface FormTemplate {
  id: string
  /** 카드에 보이는 이름 */
  label: string
  /** 만들어지는 폼의 기본 제목 */
  title: string
  /** 카드 배경색 (밝은 파스텔이라 라이트·다크 모두 같은 색을 쓴다) */
  tone: string
  /** 카드 오른쪽 아래 3D 일러스트 (public/images/templates) */
  illustration: string
  /** 호출할 때마다 새 질문 id(uuid)가 필요해서 값이 아니라 함수로 둔다 */
  buildFields: () => FormField[]
}

const question = (type: FormField['type'], label: string, extra: Partial<FormField> = {}): FormField => ({
  ...newField(type),
  label,
  ...extra,
})

// 별점 질문 타입이 없어 5개 보기 라디오로 대신한다
const RATING_OPTIONS = ['★★★★★ 매우 만족', '★★★★ 만족', '★★★ 보통', '★★ 불만족', '★ 매우 불만족']

export const FORM_TEMPLATES: FormTemplate[] = [
  {
    id: 'radio',
    label: '객관식',
    title: '객관식 설문',
    tone: 'bg-[#f3e6cf]',
    illustration: '/images/templates/multiple-choice.png',
    buildFields: () => [question('radio', '질문을 입력하세요', { options: ['보기 1', '보기 2', '보기 3'] })],
  },
  {
    id: 'checkbox',
    label: '객관식 (복수 선택)',
    title: '객관식 설문 (복수 선택)',
    tone: 'bg-[#f1d9de]',
    illustration: '/images/templates/multiple-choice-multi.png',
    buildFields: () => [question('checkbox', '해당하는 것을 모두 선택하세요', { options: ['보기 1', '보기 2', '보기 3'] })],
  },
  {
    id: 'long_text',
    label: '주관식 서술형',
    title: '주관식 설문',
    tone: 'bg-[#d8dff4]',
    illustration: '/images/templates/essay.png',
    buildFields: () => [question('long_text', '자유롭게 의견을 적어 주세요')],
  },
  {
    id: 'rating',
    label: '별점형',
    title: '만족도 설문',
    tone: 'bg-[#d6ecdc]',
    illustration: '/images/templates/rating.png',
    buildFields: () => [question('radio', '서비스에 얼마나 만족하셨나요?', { required: true, options: RATING_OPTIONS })],
  },
  {
    id: 'radio_text',
    label: '객관식 + 주관식',
    title: '객관식 + 주관식 설문',
    tone: 'bg-[#e4e5e8]',
    illustration: '/images/templates/choice-essay.png',
    buildFields: () => [
      question('radio', '질문을 입력하세요', { options: ['보기 1', '보기 2', '보기 3'] }),
      question('long_text', '그 이유를 적어 주세요'),
    ],
  },
]

export const getFormTemplate = (id: string) => FORM_TEMPLATES.find((t) => t.id === id)
