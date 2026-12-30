'use client'

import { useTransition } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { createFormAction } from '@/app/(dashboard)/dashboard/forms/actions'
import { Button } from '@/components/ui/button'

// 성공하면 서버 액션이 편집 화면으로 redirect하고, 실패하면 결과로 돌아와 토스트로 알린다
export default function NewFormButton() {
  const [isPending, startTransition] = useTransition()

  const create = () =>
    startTransition(async () => {
      const result = await createFormAction()
      if (result && !result.ok) toast.error(result.error)
    })

  return (
    <Button type="button" onClick={create} disabled={isPending}>
      <Plus />
      {isPending ? '만드는 중…' : '새 폼'}
    </Button>
  )
}
