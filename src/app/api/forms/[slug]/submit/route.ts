import { NextResponse, type NextRequest } from 'next/server'
import { CmsApiError } from '@/lib/cms-api'
import { submitForm } from '@/lib/forms/api'
import { HONEYPOT_NAME } from '@/lib/forms/answers'
import { SLUG_REGEX } from '@/lib/forms/schema'
import { rateLimit } from '@/lib/rate-limit'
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

// 같은 IP가 같은 폼에 1분에 30번까지. cms.api는 이 서버 IP만 보므로 응답자 단위 제한은 여기서 한다.
// 현장 QR 공유에서는 참석자들이 같은 Wi-Fi(같은 IP)를 쓰므로 한도를 넉넉히 둔다
const SUBMIT_LIMIT = 30
const SUBMIT_WINDOW_MS = 60_000

/** 배포 프록시가 붙이는 x-forwarded-for의 첫 값이 실제 응답자 IP다 */
function clientIp(request: NextRequest) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
}

export async function POST(request: NextRequest, { params }: { params: { slug: string } }) {
  // 형식이 틀린 slug로 제한 맵을 부풀리지 못하게 키를 만들기 전에 거른다
  if (!SLUG_REGEX.test(params.slug)) {
    return NextResponse.json({ error: '폼을 찾을 수 없습니다.', code: 'FORM_NOT_FOUND' }, { status: 404 })
  }
  if (!rateLimit(`submit:${params.slug}:${clientIp(request)}`, SUBMIT_LIMIT, SUBMIT_WINDOW_MS)) {
    return NextResponse.json(
      { error: '제출이 너무 잦습니다. 잠시 후 다시 시도해주세요.', code: 'RATE_LIMITED' },
      { status: 429 }
    )
  }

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
