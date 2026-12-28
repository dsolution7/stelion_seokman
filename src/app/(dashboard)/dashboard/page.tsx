import { redirect } from 'next/navigation'

// 대시보드의 현재 기능은 폼 빌더뿐이다
export default function DashboardPage() {
  redirect('/dashboard/forms')
}
