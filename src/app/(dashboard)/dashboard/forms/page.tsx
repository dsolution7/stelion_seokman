import type { Metadata } from 'next'
import TemplateGallery from '@/components/forms/TemplateGallery'

export const metadata: Metadata = { title: '내 설문' }

export default function FormsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">내 설문</h1>
        <p className="mt-1 text-sm text-muted-foreground">템플릿을 고르면 바로 만들 수 있고, 폼마다 고유한 링크가 생깁니다.</p>
      </div>
      <TemplateGallery />
    </div>
  )
}
