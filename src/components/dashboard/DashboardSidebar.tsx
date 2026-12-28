import Link from 'next/link'
import { LogOut } from 'lucide-react'
import { logoutAction } from '@/app/(auth)/login/actions'
import type { BuilderRole } from '@/types/auth.types'
import DashboardNav from '@/components/dashboard/DashboardNav'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

interface DashboardSidebarProps {
  email: string
  role: BuilderRole
}

function Brand() {
  return (
    <Link href="/dashboard/forms" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex size-6 items-center justify-center rounded-md bg-primary text-xs text-primary-foreground">F</span>
      폼 빌더
    </Link>
  )
}

function LogoutButton({ compact }: { compact?: boolean }) {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="ghost" size={compact ? 'icon-sm' : 'sm'} aria-label="로그아웃">
        <LogOut />
        {!compact && '로그아웃'}
      </Button>
    </form>
  )
}

// md 이상은 왼쪽 고정 사이드바, 그 아래는 상단 바로 바뀐다. 레이아웃의 md:pl-60과 너비를 맞춘다
export default function DashboardSidebar({ email, role }: DashboardSidebarProps) {
  // 이메일 앞글자를 아바타 폴백으로 사용
  const initials = email.charAt(0).toUpperCase() || '?'

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-14 items-center px-4">
          <Brand />
        </div>
        <DashboardNav className="flex-col px-2 py-2" />
        <div className="mt-auto flex items-center gap-2 border-t p-3">
          <Avatar size="sm">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-medium">{email}</p>
            <p className="text-muted-foreground">{role === 'admin' ? '관리자' : '클라이언트'}</p>
          </div>
          <LogoutButton compact />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur md:hidden">
        <Brand />
        <div className="flex items-center gap-1">
          <DashboardNav />
          <LogoutButton compact />
        </div>
      </header>
    </>
  )
}
