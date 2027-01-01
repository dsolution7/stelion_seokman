'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { ChevronUp, LogOut, Settings, User } from 'lucide-react'
import { logoutAction } from '@/app/actions'
import type { BuilderRole } from '@/types/auth.types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function AccountMenu({
  email,
  role,
  name,
  avatarUrl,
  compact = false,
}: {
  compact?: boolean
  email: string
  role: BuilderRole
  name: string | null
  avatarUrl: string | null
}) {
  const logoutFormRef = useRef<HTMLFormElement>(null)
  const displayName = name || email
  // 이름(없으면 이메일) 앞글자를 아바타 폴백으로 사용
  const initials = displayName.charAt(0).toUpperCase() || '?'

  return (
    <>
      {/* 팝업은 포털로 렌더링돼 폼 안에 둘 수 없으니, 메뉴 밖의 폼을 항목에서 제출한다 */}
      <form ref={logoutFormRef} action={logoutAction} className="hidden" />
      <DropdownMenu>
        {/* compact: 모바일 상단 바용. 아바타만 보이는 40px 터치 영역이고 메뉴는 아래로 펼친다 */}
        <DropdownMenuTrigger
          aria-label={compact ? '계정 메뉴' : undefined}
          className={
            compact
              ? 'flex size-10 shrink-0 items-center justify-center rounded-full outline-none transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[popup-open]:bg-muted'
              : 'flex w-full items-center gap-2 rounded-xl p-2 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[popup-open]:bg-muted'
          }
        >
          <Avatar>
            {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          {!compact && (
            <>
              <div className="min-w-0 flex-1 text-xs">
                <p className="truncate font-medium">{displayName}</p>
                <p className="text-muted-foreground">{role === 'admin' ? '관리자' : '클라이언트'}</p>
              </div>
              <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
            </>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side={compact ? 'bottom' : 'top'}
          align={compact ? 'end' : 'start'}
          className={compact ? 'min-w-48' : 'w-[var(--anchor-width)] min-w-48'}
        >
          <DropdownMenuItem render={<Link href="/dashboard/settings" />}>
            <Settings />
            설정
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
            <User />
            프로필 설정
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => logoutFormRef.current?.requestSubmit()}>
            <LogOut />
            로그아웃
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
