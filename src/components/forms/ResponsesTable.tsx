'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import type { FormResponse, ResponseStatus } from '@/types/form.types'
import { RESPONSE_STATUSES } from '@/types/form.types'
import { findAnswer, formatAnswer, RESPONSE_STATUS_LABELS } from '@/lib/forms/responses'
import { updateResponseAction } from '@/app/(dashboard)/dashboard/forms/actions'
import { ResponseStatusBadge } from '@/components/forms/FormStatusBadge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

export interface ResponseRow {
  response: FormResponse
  /** 서버에서 포맷한 제출 시각. 브라우저마다 Intl 출력이 달라 hydration이 어긋나는 걸 막는다 */
  createdLabel: string
}

interface ResponsesTableProps {
  formId: string
  rows: ResponseRow[]
  /** 표에 미리 보여 줄 질문 (앞쪽 몇 개만) */
  columns: { id: string; label: string }[]
}

const STATUS_ITEMS = Object.fromEntries(RESPONSE_STATUSES.map((s) => [s, RESPONSE_STATUS_LABELS[s]]))

export default function ResponsesTable({ formId, rows, columns }: ResponsesTableProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // 저장 후 revalidatePath로 rows가 새로 내려오므로 선택은 id로만 들고 있는다
  const selected = rows.find((r) => r.response.id === selectedId) ?? null

  return (
    <>
      <div className="overflow-x-auto rounded-xl border bg-background">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="whitespace-nowrap px-4 py-2.5 font-medium">제출 시각</th>
              {columns.map((c) => (
                <th key={c.id} scope="col" className="hidden max-w-48 truncate px-4 py-2.5 font-medium md:table-cell">
                  {c.label}
                </th>
              ))}
              <th scope="col" className="px-4 py-2.5 font-medium">상태</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map(({ response, createdLabel }) => (
              <tr
                key={response.id}
                className="cursor-pointer transition-colors hover:bg-muted/30"
                onClick={() => setSelectedId(response.id)}
              >
                <td className="whitespace-nowrap px-4 py-3">
                  {/* 행 클릭은 마우스용이고, 키보드 사용자는 이 버튼으로 연다 */}
                  <button type="button" className="text-left font-medium hover:underline" onClick={() => setSelectedId(response.id)}>
                    {createdLabel}
                  </button>
                  {response.admin_memo && <p className="mt-0.5 max-w-48 truncate text-xs text-muted-foreground">메모: {response.admin_memo}</p>}
                </td>
                {columns.map((c) => (
                  <td key={c.id} className="hidden max-w-48 truncate px-4 py-3 text-muted-foreground md:table-cell">
                    {formatAnswer(findAnswer(response.answers, c.id)?.value) || '—'}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <ResponseStatusBadge status={response.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
          {selected && (
            // 다른 응답을 열거나 저장으로 값이 바뀌면 편집 상태를 새로 시작한다
            <ResponseDetail key={`${selected.response.id}:${selected.response.updated_at}`} formId={formId} row={selected} />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

function ResponseDetail({ formId, row: { response, createdLabel } }: { formId: string; row: ResponseRow }) {
  const [status, setStatus] = useState<ResponseStatus>(response.status)
  const [memo, setMemo] = useState(response.admin_memo ?? '')
  const [isSaving, startSaving] = useTransition()
  const isDirty = status !== response.status || memo.trim() !== (response.admin_memo ?? '')

  const save = () =>
    startSaving(async () => {
      const result = await updateResponseAction(formId, response.id, { status, admin_memo: memo.trim() || null })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success('저장했습니다.')
    })

  return (
    <>
      <DialogHeader>
        <DialogTitle>응답 상세</DialogTitle>
        <DialogDescription>{createdLabel} 제출</DialogDescription>
      </DialogHeader>

      {response.answers.length === 0 ? (
        <p className="text-muted-foreground">입력된 답이 없습니다.</p>
      ) : (
        <dl className="divide-y rounded-lg border">
          {response.answers.map((a) => (
            <div key={a.fieldId} className="space-y-1 p-3">
              <dt className="text-xs text-muted-foreground">{a.label}</dt>
              <dd className="whitespace-pre-line break-words">{formatAnswer(a.value) || '—'}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="space-y-3 border-t pt-4">
        <div className="space-y-1.5">
          <Label htmlFor="response-status">처리 상태</Label>
          <Select items={STATUS_ITEMS} value={status} onValueChange={(v) => v && setStatus(v as ResponseStatus)}>
            <SelectTrigger id="response-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RESPONSE_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {RESPONSE_STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="response-memo">관리자 메모</Label>
          <Textarea
            id="response-memo"
            rows={3}
            maxLength={2000}
            placeholder="응답자에게는 보이지 않습니다."
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />
        </div>
        <div className="flex justify-end">
          <Button type="button" disabled={!isDirty || isSaving} onClick={save}>
            {isSaving ? '저장 중…' : '저장'}
          </Button>
        </div>
      </div>
    </>
  )
}
