'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FileText, Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/dashboard/forms', label: '내 폼', icon: FileText },
  { href: '/dashboard/responses', label: '응답', icon: Inbox },
]

// 활성 표시에 usePathname이 필요한 부분만 클라이언트로 떼어 사이드바 나머지는 서버 컴포넌트로 둔다
export default function DashboardNav({ className }: { className?: string }) {
  const pathname = usePathname()

  return (
    <nav className={cn('flex gap-1', className)} aria-label="대시보드 메뉴">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`)
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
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
