import type { Metadata } from 'next'
import Link from 'next/link'
import { FileText, Plus } from 'lucide-react'
import type { FormStatus } from '@/types/form.types'
import { listForms } from '@/lib/forms/api'
import { formPublicUrl } from '@/lib/forms/url'
import { FORM_STATUS_DOT, FORM_STATUS_LABELS } from '@/lib/forms/status'
import { cn } from '@/lib/utils'
import { createFormAction } from '@/app/(dashboard)/dashboard/forms/actions'
import FormShareDialog from '@/components/forms/FormShareDialog'
import FormStatusBadge from '@/components/forms/FormStatusBadge'
import { Button, buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = { title: '내 폼' }
export const dynamic = 'force-dynamic'

const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeZone: 'Asia/Seoul' })
const STAT_STATUSES: FormStatus[] = ['published', 'draft', 'closed']

function NewFormButton() {
  return (
    <form action={createFormAction}>
      <Button type="submit">
        <Plus />새 폼
      </Button>
    </form>
  )
}

export default async function FormsPage() {
  // 목록은 한 화면에 최대 50개. 그 이상 쓰게 되면 페이지네이션을 붙인다
  const { data: forms, total } = await listForms(1, 50)
  // cms.api에 상태별 집계 API가 없어 불러온 목록에서 센다 (50개를 넘기면 집계 API가 필요하다)
  const counts = Object.fromEntries(
    STAT_STATUSES.map((s) => [s, forms.filter((f) => f.status === s).length])
  ) as Record<FormStatus, number>

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">내 폼</h1>
          <p className="mt-1 text-sm text-muted-foreground">폼마다 고유한 링크가 만들어집니다.</p>
        </div>
        <NewFormButton />
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border bg-background p-4">
          <dt className="text-xs text-muted-foreground">전체 폼</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{total}</dd>
        </div>
        {STAT_STATUSES.map((s) => (
          <div key={s} className="rounded-xl border bg-background p-4">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={cn('size-1.5 rounded-full', FORM_STATUS_DOT[s])} aria-hidden="true" />
              {FORM_STATUS_LABELS[s]}
            </dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{counts[s]}</dd>
          </div>
        ))}
      </dl>

      {forms.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-background px-6 py-16 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-muted">
            <FileText className="size-5 text-muted-foreground" />
          </span>
          <div>
            <p className="font-medium">아직 만든 폼이 없습니다</p>
            <p className="mt-1 text-sm text-muted-foreground">새 폼을 만들면 바로 공유할 수 있는 링크가 생깁니다.</p>
          </div>
          <NewFormButton />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-background">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">폼</th>
                <th scope="col" className="hidden px-4 py-2.5 font-medium sm:table-cell">상태</th>
                <th scope="col" className="hidden px-4 py-2.5 text-right font-medium md:table-cell">질문</th>
                <th scope="col" className="hidden px-4 py-2.5 font-medium lg:table-cell">최근 수정</th>
                <th scope="col" className="px-4 py-2.5">
                  <span className="sr-only">작업</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {forms.map((form) => (
                <tr key={form.id} className="transition-colors hover:bg-muted/30">
                  <td className="max-w-0 px-4 py-3">
                    <Link href={`/dashboard/forms/${form.id}`} className="block truncate font-medium hover:underline">
                      {form.title}
                    </Link>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">{formPublicUrl(form.slug)}</p>
                    {/* 좁은 화면에서는 상태 열이 숨으므로 제목 아래에 보여 준다 */}
                    <div className="mt-1.5 sm:hidden">
                      <FormStatusBadge status={form.status} />
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <FormStatusBadge status={form.status} />
                  </td>
                  <td className="hidden px-4 py-3 text-right tabular-nums text-muted-foreground md:table-cell">
                    {form.fields.length}
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-muted-foreground lg:table-cell">
                    {dateFormat.format(new Date(form.updated_at))}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <FormShareDialog slug={form.slug} title={form.title} isPublished={form.status === 'published'} />
                      <Link href={`/dashboard/forms/${form.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                        편집
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
