'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FileText, Inbox, List } from 'lucide-react'
import { cn } from '@/lib/utils'

// 설문 편집 화면(/dashboard/forms/[id])은 목록에서 들어가므로 "설문 목록"이 활성으로 보이게 한다.
// 접두어 비교만 쓰면 "내 설문"(/dashboard/forms)이 하위 경로에서 함께 켜지므로 match로 따로 판단한다
const NAV_ITEMS = [
  { href: '/dashboard/forms', label: '내 설문', icon: FileText, match: (p: string) => p === '/dashboard/forms' },
  { href: '/dashboard/forms/list', label: '설문 목록', icon: List, match: (p: string) => p.startsWith('/dashboard/forms/') },
  { href: '/dashboard/responses', label: '응답', icon: Inbox, match: (p: string) => p.startsWith('/dashboard/responses') },
]

// 활성 표시에 usePathname이 필요한 부분만 클라이언트로 떼어 사이드바 나머지는 서버 컴포넌트로 둔다.
// sidebar: 데스크톱 사이드바의 세로 목록, tabbar: 모바일 하단 고정 탭 바(메뉴 3개가 상단 바에 안 들어가 글자가 꺾였다)
export default function DashboardNav({ className, variant = 'sidebar' }: { className?: string; variant?: 'sidebar' | 'tabbar' }) {
  const pathname = usePathname()

  if (variant === 'tabbar') {
    return (
      <nav
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 flex border-t bg-background/90 px-2 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden',
          className
        )}
        aria-label="대시보드 메뉴"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className="flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs text-muted-foreground"
            >
              <span
                className={cn(
                  'flex h-7 w-14 items-center justify-center rounded-full transition-colors',
                  active && 'bg-sidebar-accent text-foreground'
                )}
              >
                <Icon className="size-5" />
              </span>
              <span className={cn('whitespace-nowrap', active && 'font-medium text-foreground')}>{label}</span>
            </Link>
          )
        })}
      </nav>
    )
  }

  return (
    <nav className={cn('flex gap-1', className)} aria-label="대시보드 메뉴">
      {NAV_ITEMS.map(({ href, label, icon: Icon, match }) => {
        const active = match(pathname)
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              active && 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
