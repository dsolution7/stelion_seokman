import type { Metadata } from 'next'
import { requireSession } from '@/lib/auth/session'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'

export const metadata: Metadata = { robots: 'noindex, nofollow' }

// 공개 프로필(/)·공개 폼(/f/*)은 로그인과 무관하므로 세션 확인은 이 (dashboard) 그룹에만 둔다
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = requireSession()

  return (
    <div className="min-h-screen bg-muted/30 md:pl-60">
      <DashboardSidebar email={user.email ?? ''} role={user.role} />
      <main className="px-4 py-6 sm:px-8 lg:py-8">{children}</main>
    </div>
  )
}
