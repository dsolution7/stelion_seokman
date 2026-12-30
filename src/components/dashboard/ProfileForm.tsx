'use client'

import { useRef, useState, useTransition } from 'react'
import { Minus } from 'lucide-react'
import { toast } from 'sonner'
import { saveProfileAction } from '@/app/(dashboard)/dashboard/profile/actions'
import { resizeAvatar } from '@/lib/profile/resize-avatar'
import type { BuilderRole, Profile } from '@/types/auth.types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const ACCEPT = 'image/jpeg,image/png,image/webp'
const MAX_INPUT_BYTES = 10 * 1024 * 1024
const ROLE_LABEL: Record<BuilderRole, string> = { admin: '관리자', client: '클라이언트' }

export default function ProfileForm({ profile, role }: { profile: Profile; role: BuilderRole }) {
  const [saved, setSaved] = useState(profile)
  const [name, setName] = useState(profile.full_name ?? '')
  // 이미지는 저장 버튼을 눌러야 반영된다. 고르기만 한 사진은 미리보기로만 들고 있는다
  const [newAvatar, setNewAvatar] = useState<string | null>(null)
  const [removed, setRemoved] = useState(false)
  const [pending, startTransition] = useTransition()
  const fileRef = useRef<HTMLInputElement>(null)

  const preview = removed ? null : (newAvatar ?? saved.avatar_url)
  const initial = (name || saved.email).charAt(0).toUpperCase() || '?'
  const dirty = name.trim() !== (saved.full_name ?? '') || newAvatar !== null || removed

  async function onPickFile(file: File | undefined) {
    if (!file) return
    if (!ACCEPT.split(',').includes(file.type)) return void toast.error('JPG, PNG, WEBP 파일만 올릴 수 있습니다.')
    if (file.size > MAX_INPUT_BYTES) return void toast.error('10MB 이하의 이미지를 선택해주세요.')
    try {
      setNewAvatar(await resizeAvatar(file))
      setRemoved(false)
    } catch {
      toast.error('이미지를 불러오지 못했습니다. 다른 파일을 선택해주세요.')
    }
  }

  function removeAvatar() {
    setNewAvatar(null)
    setRemoved(true)
  }

  function onSave() {
    startTransition(async () => {
      const result = await saveProfileAction(
        name.trim(),
        newAvatar ? { kind: 'new', dataUrl: newAvatar } : removed ? { kind: 'remove' } : { kind: 'keep' }
      )
      if (!result.ok) return void toast.error(result.error)
      setSaved(result.data)
      setName(result.data.full_name ?? '')
      setNewAvatar(null)
      setRemoved(false)
      toast.success('프로필을 저장했습니다.')
    })
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex justify-center py-6">
          <div className="relative size-40 overflow-hidden rounded-3xl bg-muted sm:size-48">
            {preview ? (
              // 소유자가 올린 외부 저장소(Supabase Storage) 주소라 next/image 도메인 허용 목록에 넣지 않는다
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="프로필 이미지" className="size-full object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-5xl font-semibold text-muted-foreground">
                {initial}
              </span>
            )}
            {preview && (
              <button
                type="button"
                onClick={removeAvatar}
                aria-label="프로필 이미지 삭제"
                className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-xl bg-black/50 text-white transition-colors hover:bg-black/70"
              >
                <Minus className="size-4" />
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="profile-name">이름</Label>
            <Input id="profile-name" value={name} maxLength={50} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-email">이메일</Label>
            <Input id="profile-email" value={saved.email} disabled readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-role">역할</Label>
            <Input id="profile-role" value={ROLE_LABEL[role]} disabled readOnly />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted text-lg font-semibold text-muted-foreground">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="size-full object-cover" />
              ) : (
                initial
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">프로필 이미지</p>
              <p className="text-sm text-muted-foreground">파일형식 JPG, PNG, WEBP (자동으로 256×256으로 줄여 저장)</p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => {
                void onPickFile(e.target.files?.[0])
                // 같은 파일을 다시 골라도 change가 일어나도록 비운다
                e.target.value = ''
              }}
            />
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                불러오기
              </Button>
              <Button type="button" variant="outline" onClick={removeAvatar} disabled={!preview}>
                삭제
              </Button>
            </div>
          </div>
          <div className="flex justify-end border-t pt-4">
            <Button type="button" size="lg" onClick={onSave} disabled={!dirty || pending}>
              {pending ? '저장 중…' : '변경사항 저장'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
