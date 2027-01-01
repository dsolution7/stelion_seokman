import type { Metadata } from 'next'
import { requireSession } from '@/lib/auth/session'
import { getProfileOrNull } from '@/lib/profile/api'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'

export const metadata: Metadata = { robots: 'noindex, nofollow' }

// 공개 프로필(/)·공개 폼(/f/*)은 로그인과 무관하므로 세션 확인은 이 (dashboard) 그룹에만 둔다
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = requireSession()
  const profile = await getProfileOrNull()

  return (
    <div className="min-h-screen bg-background md:pl-[17rem]">
      <DashboardSidebar email={user.email ?? ''} role={user.role} name={profile?.full_name ?? null} avatarUrl={profile?.avatar_url ?? null} />
      {/* 모바일은 하단 고정 탭 바(72px)에 내용이 가리지 않도록 아래 여백을 더 둔다 */}
      <main className="px-4 pt-6 pb-24 sm:px-8 md:pb-6 lg:py-8">{children}</main>
    </div>
  )
}
