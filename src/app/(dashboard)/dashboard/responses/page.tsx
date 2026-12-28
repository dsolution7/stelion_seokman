import type { Metadata } from 'next'
import Link from 'next/link'
import { Inbox } from 'lucide-react'
import type { FormResponse, ResponseStatus } from '@/types/form.types'
import { RESPONSE_STATUSES } from '@/types/form.types'
import { CmsApiError } from '@/lib/cms-api'
import { listAllForms, listResponses } from '@/lib/forms/api'
import { isInputField } from '@/lib/forms/field-types'
import { RESPONSE_STATUS_LABELS, RESPONSES_PAGE_SIZE } from '@/lib/forms/responses'
import { cn } from '@/lib/utils'
import ResponsesTable from '@/components/forms/ResponsesTable'
import { buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = { title: '폼 응답' }
export const dynamic = 'force-dynamic'

const dateTimeFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' })
// 표에는 앞쪽 질문 몇 개만 미리 보여 주고 나머지는 상세에서 본다
const PREVIEW_COLUMNS = 3

interface Props {
  searchParams: { form?: string; page?: string; status?: string }
}

function Empty({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-background px-6 py-16 text-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-muted">
        <Inbox className="size-5 text-muted-foreground" />
      </span>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}

// cms.api 관리자 /responses 화면을 옮긴 것. 그쪽은 env 고정 소유자로 Supabase를 직접 읽지만,
// 여기서는 로그인한 사용자 소유 폼만 cms.api 응답 API로 읽는다
export default async function ResponsesPage({ searchParams }: Props) {
  const { data: forms } = await listAllForms()
  const selected = forms.find((f) => f.id === searchParams.form) ?? forms[0]
  const status = (RESPONSE_STATUSES as readonly string[]).includes(searchParams.status ?? '')
    ? (searchParams.status as ResponseStatus)
    : undefined
  const requestedPage = Math.min(10_000, Math.max(1, Number.parseInt(searchParams.page ?? '1', 10) || 1))

  let responses: FormResponse[] = []
  let total = 0
  let page = requestedPage
  if (selected) {
    const fetchPage = (n: number) => listResponses(selected.id, { page: n, limit: RESPONSES_PAGE_SIZE, status })
    try {
      ;({ data: responses, total } = await fetchPage(requestedPage))
    } catch (err) {
      // 범위를 벗어난 page는 PostgREST가 거절해 cms.api가 오류를 낸다. 1페이지로 total을 얻어 마지막 페이지로 보정한다
      if (requestedPage === 1 || !(err instanceof CmsApiError)) throw err
      ;({ data: responses, total } = await fetchPage(1))
      page = Math.min(requestedPage, Math.max(1, Math.ceil(total / RESPONSES_PAGE_SIZE)))
      if (page !== 1) ({ data: responses, total } = await fetchPage(page))
    }
  }
  const totalPages = Math.max(1, Math.ceil(total / RESPONSES_PAGE_SIZE))

  const href = (params: { form?: string; status?: ResponseStatus; page?: number }) => {
    const sp = new URLSearchParams()
    if (params.form) sp.set('form', params.form)
    if (params.status) sp.set('status', params.status)
    if (params.page && params.page > 1) sp.set('page', String(params.page))
    return `/dashboard/responses?${sp}`
  }

  const columns = (selected?.fields ?? [])
    .filter((f) => isInputField(f.type))
    .slice(0, PREVIEW_COLUMNS)
    .map((f) => ({ id: f.id, label: f.label }))
  const rows = responses.map((response) => ({
    response,
    createdLabel: dateTimeFormat.format(new Date(response.created_at)),
  }))

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">폼 응답</h1>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {selected ? `${selected.title} · ${status ? `${RESPONSE_STATUS_LABELS[status]} ` : '총 '}${total}건` : '등록된 폼이 없습니다'}
          </p>
        </div>
        {selected && (
          <Link href={`/dashboard/forms/${selected.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            폼 편집
          </Link>
        )}
      </div>

      {!selected ? (
        <Empty message="등록된 폼이 없습니다" />
      ) : (
        <>
          <div className="space-y-3">
            <nav className="flex flex-wrap gap-2" aria-label="폼 선택">
              {forms.map((f) => (
                <Link
                  key={f.id}
                  href={href({ form: f.id })}
                  aria-current={f.id === selected.id ? 'page' : undefined}
                  className={cn(
                    'max-w-60 truncate rounded-lg border px-3 py-1.5 text-sm transition-colors',
                    f.id === selected.id
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {f.title}
                </Link>
              ))}
            </nav>

            <nav className="flex flex-wrap gap-1 border-b" aria-label="처리 상태">
              {[undefined, ...RESPONSE_STATUSES].map((s) => (
                <Link
                  key={s ?? 'all'}
                  href={href({ form: selected.id, status: s })}
                  aria-current={s === status ? 'page' : undefined}
                  className={cn(
                    '-mb-px border-b-2 border-transparent px-2.5 pb-2 text-sm text-muted-foreground hover:text-foreground',
                    s === status && 'border-foreground font-medium text-foreground'
                  )}
                >
                  {s ? RESPONSE_STATUS_LABELS[s] : '전체'}
                </Link>
              ))}
            </nav>
          </div>

          {responses.length === 0 ? (
            <Empty message={status ? `${RESPONSE_STATUS_LABELS[status]} 상태의 응답이 없습니다` : '아직 접수된 응답이 없습니다'} />
          ) : (
            <ResponsesTable formId={selected.id} rows={rows} columns={columns} />
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 text-sm">
              {page > 1 ? (
                <Link href={href({ form: selected.id, status, page: page - 1 })} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                  이전
                </Link>
              ) : (
                <span className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'pointer-events-none opacity-50')}>이전</span>
              )}
              <span className="px-2 tabular-nums text-muted-foreground">
                {page} / {totalPages}
              </span>
              {page < totalPages ? (
                <Link href={href({ form: selected.id, status, page: page + 1 })} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                  다음
                </Link>
              ) : (
                <span className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'pointer-events-none opacity-50')}>다음</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
