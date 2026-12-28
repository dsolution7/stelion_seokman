import { NextResponse, type NextRequest } from 'next/server'
import { CmsApiError } from '@/lib/cms-api'
import { submitForm } from '@/lib/forms/api'
import { HONEYPOT_NAME } from '@/lib/forms/answers'
import type { SubmitAnswer } from '@/types/form.types'

// 브라우저가 CMS_API_KEY 없이 제출할 수 있도록 같은 출처에서 cms.api로 넘겨 주는 프록시.
// 답변 형식 검증은 cms.api(buildAnswers)가 하므로 여기서는 모양만 확인한다.

function isAnswers(value: unknown): value is SubmitAnswer[] {
  return (
    Array.isArray(value) &&
    value.length <= 100 &&
    value.every((a) => typeof a === 'object' && a !== null && typeof (a as SubmitAnswer).fieldId === 'string')
  )
}

export async function POST(request: NextRequest, { params }: { params: { slug: string } }) {
  const body: unknown = await request.json().catch(() => null)
  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: '잘못된 요청입니다.', code: 'INVALID_BODY' }, { status: 400 })
  }
  const { answers, [HONEYPOT_NAME]: honeypot } = body as Record<string, unknown>

  // 봇에게 실패를 알려 주면 우회를 시도하므로 성공처럼 응답하고 저장하지 않는다
  if (typeof honeypot === 'string' && honeypot.trim() !== '') {
    return NextResponse.json({ data: { id: null, success_message: null } })
  }
  if (!isAnswers(answers)) {
    return NextResponse.json({ error: '잘못된 요청입니다.', code: 'INVALID_BODY' }, { status: 400 })
  }

  try {
    const data = await submitForm(params.slug, answers, request.headers.get('user-agent'))
    return NextResponse.json({ data })
  } catch (err) {
    if (err instanceof CmsApiError && err.status < 500) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status })
    }
    console.error('[form submit]', err)
    return NextResponse.json({ error: '제출하지 못했습니다. 잠시 후 다시 시도해주세요.' }, { status: 502 })
  }
}
