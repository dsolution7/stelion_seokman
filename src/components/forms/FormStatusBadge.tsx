import type { FormStatus, ResponseStatus } from '@/types/form.types'
import { FORM_STATUS_DOT, FORM_STATUS_LABELS } from '@/lib/forms/status'
import { RESPONSE_STATUS_DOT, RESPONSE_STATUS_LABELS } from '@/lib/forms/responses'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

function DotBadge({ dot, label }: { dot: string; label: string }) {
  return (
    <Badge variant="outline" className="gap-1.5 font-normal">
      <span className={cn('size-1.5 rounded-full', dot)} aria-hidden="true" />
      {label}
    </Badge>
  )
}

export default function FormStatusBadge({ status }: { status: FormStatus }) {
  return <DotBadge dot={FORM_STATUS_DOT[status]} label={FORM_STATUS_LABELS[status]} />
}

export function ResponseStatusBadge({ status }: { status: ResponseStatus }) {
  return <DotBadge dot={RESPONSE_STATUS_DOT[status]} label={RESPONSE_STATUS_LABELS[status]} />
}
