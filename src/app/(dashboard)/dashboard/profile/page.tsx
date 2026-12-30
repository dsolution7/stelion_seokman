import type { Metadata } from 'next'
import { requireSession } from '@/lib/auth/session'
import { getProfile } from '@/lib/profile/api'
import ProfileForm from '@/components/dashboard/ProfileForm'

export const metadata: Metadata = { title: '프로필 설정' }

export default async function ProfilePage() {
  const { user } = requireSession()
  const profile = await getProfile()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">프로필 설정</h1>
      <ProfileForm profile={profile} role={user.role} />
    </div>
  )
}
