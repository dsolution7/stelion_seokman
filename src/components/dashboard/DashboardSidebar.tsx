import Image from 'next/image'
import Link from 'next/link'
import type { BuilderRole } from '@/types/auth.types'
import DashboardNav from '@/components/dashboard/DashboardNav'
import AccountMenu from '@/components/dashboard/AccountMenu'

interface DashboardSidebarProps {
  email: string
  role: BuilderRole
  name: string | null
  avatarUrl: string | null
}

function Brand() {
  return (
    <Link href="/dashboard/forms" className="font-semibold tracking-tight">
      STELIONASSET 폼 빌더
    </Link>
  )
}

// md 이상은 왼쪽에 떠 있는 카드형 사이드바, 그 아래는 상단 바(브랜드·계정) + 하단 탭 바(메뉴)로 바뀐다. 레이아웃의 md:pl-[17rem](w-60 + 좌우 여백 1rem)과 맞춘다
export default function DashboardSidebar({ email, role, name, avatarUrl }: DashboardSidebarProps) {
  return (
    <>
      <aside className="fixed inset-y-4 left-4 z-30 hidden w-60 flex-col rounded-3xl bg-sidebar text-sidebar-foreground shadow-sm md:flex">
        <div className="flex h-14 items-center px-4">
          <Brand />
        </div>
        <DashboardNav className="flex-col px-2 py-2" />
        <div className="mt-auto border-t p-3">
          <AccountMenu email={email} role={role} name={name} avatarUrl={avatarUrl} />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background/90 pr-3 pl-4 backdrop-blur md:hidden">
        <span className="flex min-w-0 items-center gap-2">
          <Image src="/images/stelion-logo.png" alt="" width={20} height={25} priority />
          <Brand />
        </span>
        <AccountMenu compact email={email} role={role} name={name} avatarUrl={avatarUrl} />
      </header>
      <DashboardNav variant="tabbar" />
    </>
  )
}
