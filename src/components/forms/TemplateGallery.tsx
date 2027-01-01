'use client'

import { useState, useTransition, type CSSProperties } from 'react'
import Image from 'next/image'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { createFormAction } from '@/app/(dashboard)/dashboard/forms/actions'
import { FORM_TEMPLATES } from '@/lib/forms/templates'
import { cn } from '@/lib/utils'

const CARD = 'relative flex aspect-square flex-col rounded-3xl p-5 text-left text-[15px] font-medium text-zinc-900 shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-60'

const ILLUSTRATION_MASK: CSSProperties = {
  WebkitMaskImage: 'url(/images/templates/mask.svg)',
  maskImage: 'url(/images/templates/mask.svg)',
  WebkitMaskSize: '100% 100%',
  maskSize: '100% 100%',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
}

// 성공하면 서버 액션이 편집 화면으로 redirect하고, 실패하면 결과로 돌아와 토스트로 알린다
export default function TemplateGallery() {
  const [isPending, startTransition] = useTransition()
  const [pendingId, setPendingId] = useState<string | null>(null)

  const create = (templateId?: string) => {
    setPendingId(templateId ?? 'blank')
    startTransition(async () => {
      const result = await createFormAction(templateId)
      if (result && !result.ok) toast.error(result.error)
      setPendingId(null)
    })
  }

  return (
    <section aria-labelledby="template-heading" className="space-y-4">
      <h2 id="template-heading" className="text-lg font-bold tracking-tight">
        원하는 설문을 만들어보세요!
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <button type="button" onClick={() => create()} disabled={isPending} className={cn(CARD, 'items-center justify-center gap-3 bg-white')}>
          <span className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-500">
            <Plus className="size-8" />
          </span>
          {pendingId === 'blank' ? '만드는 중…' : '직접 만들기'}
        </button>
        {FORM_TEMPLATES.map((t) => (
          <button key={t.id} type="button" onClick={() => create(t.id)} disabled={isPending} className={cn(CARD, t.tone)}>
            {pendingId === t.id ? '만드는 중…' : t.label}
            {/* 방사형 페이드 마스크로 일러스트 가장자리가 카드 배경색에 녹아들게 한다 */}
            <span aria-hidden className="pointer-events-none absolute inset-[29.09%_2.73%_2.73%_29.09%]" style={ILLUSTRATION_MASK}>
              <Image src={t.illustration} alt="" fill sizes="150px" className="object-cover" />
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
