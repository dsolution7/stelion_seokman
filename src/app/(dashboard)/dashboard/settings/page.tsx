import type { Metadata } from 'next'
import { CheckCircle2 } from 'lucide-react'
import { requireSession } from '@/lib/auth/session'
import ThemeSelector from '@/components/dashboard/ThemeSelector'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = { title: '설정' }

export default function SettingsPage() {
  const { user } = requireSession()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">설정</h1>
        <p className="mt-1 text-sm text-muted-foreground">계정 관리와 상세 설정을 할 수 있어요.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>계정 설정</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4 text-sm">
          <span>로그인 계정</span>
          <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
            <span className="truncate">{user.email}</span>
            <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>서비스 설정</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4 text-sm">
          <span>테마</span>
          <ThemeSelector />
        </CardContent>
      </Card>
    </div>
  )
}
