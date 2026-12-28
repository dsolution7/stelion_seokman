'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { toast } from 'sonner'
import { Copy, Download, QrCode } from 'lucide-react'
import { formPublicUrl } from '@/lib/forms/url'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

interface FormShareDialogProps {
  slug: string
  title: string
  /** 초안·마감 폼은 링크를 열어도 404/마감 안내가 나오므로 함께 알려 준다 */
  isPublished: boolean
}

export async function copyFormUrl(slug: string) {
  try {
    await navigator.clipboard.writeText(formPublicUrl(slug))
    toast.success('링크를 복사했습니다.')
  } catch {
    toast.error('복사하지 못했습니다. 주소를 직접 선택해 복사해주세요.')
  }
}

// QrShareSheet(공개 프로필)는 profile.css 스코프에 묶여 있어 대시보드에서는 shadcn Dialog로 따로 둔다
export default function FormShareDialog({ slug, title, isPublished }: FormShareDialogProps) {
  const [open, setOpen] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const url = formPublicUrl(slug)

  useEffect(() => {
    if (!open) return
    // Dialog 팝업이 마운트된 다음 프레임에 canvas가 생긴다
    const id = requestAnimationFrame(() => {
      if (canvasRef.current) {
        QRCode.toCanvas(canvasRef.current, url, { width: 200, margin: 1 }).catch(() => {
          toast.error('QR 코드를 만들지 못했습니다.')
        })
      }
    })
    return () => cancelAnimationFrame(id)
  }, [open, url])

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `form-${slug}-qr.png`
    link.click()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <QrCode />
        공유
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {isPublished ? '이 링크로 누구나 응답할 수 있습니다.' : '게시하기 전에는 이 링크로 응답을 받을 수 없습니다.'}
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <Input readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
          <Button variant="outline" size="icon" onClick={() => copyFormUrl(slug)} aria-label="링크 복사">
            <Copy />
          </Button>
        </div>
        <canvas ref={canvasRef} className="mx-auto rounded-md border" aria-label={`${title} QR 코드`} />
        <Button variant="outline" onClick={download}>
          <Download />
          QR 이미지 저장
        </Button>
      </DialogContent>
    </Dialog>
  )
}
