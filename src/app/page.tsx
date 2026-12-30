import type { Metadata } from 'next'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth/session'
import LoginForm from '@/components/auth/LoginForm'
import { Link2, ListChecks, QrCode } from 'lucide-react'

export const metadata: Metadata = { title: '로그인', robots: 'noindex, nofollow' }

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  if (getSession()) redirect('/dashboard/forms')

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-background p-10 text-foreground lg:flex">
        <span className="flex items-center gap-2 font-semibold">
          <Image src="/images/stelion-logo.png" alt="STELION ASSET" width={28} height={35} priority />
          STELIONASSET 폼 빌더
        </span>
        <div className="space-y-6">
          <h2 className="text-3xl font-semibold leading-snug tracking-tight">
            필요한 질문만 골라
            <br />
            링크 하나로 응답을 받으세요.
          </h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <ListChecks className="size-4" />
              단답·객관식·날짜·동의 등 다양한 질문 유형
            </li>
            <li className="flex items-center gap-2">
              <Link2 className="size-4" />
              폼마다 바로 만들어지는 고유 주소
            </li>
            <li className="flex items-center gap-2">
              <QrCode className="size-4" />
              QR 코드로 현장에서 바로 공유
            </li>
          </ul>
        </div>
        <p className="text-xs text-muted-foreground">발급받은 계정으로만 이용할 수 있습니다.</p>
      </section>

      <section className="dark flex items-center justify-center bg-background px-4 py-12 text-foreground">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">로그인</h1>
            <p className="text-sm text-muted-foreground">발급받은 계정으로 로그인하세요.</p>
          </div>
          <LoginForm next={searchParams.next} />
        </div>
      </section>
    </main>
  )
}
