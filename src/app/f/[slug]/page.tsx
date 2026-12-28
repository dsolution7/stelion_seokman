import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Lock } from 'lucide-react'
import { getPublicForm } from '@/lib/forms/api'
import { SITE_URL } from '@/lib/site-config'
import { FORM_PATH_PREFIX } from '@/lib/forms/url'
import FormRenderer from '@/components/forms/FormRenderer'
import { isInputField } from '@/lib/forms/field-types'
import { Card, CardContent } from '@/components/ui/card'

// generateMetadata와 페이지가 같은 요청에서 cms.api를 두 번 부르지 않게 한다
const loadForm = cache(getPublicForm)

interface Props {
  params: { slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const form = await loadForm(params.slug)
  if (!form) return { title: '폼을 찾을 수 없습니다', robots: { index: false } }
  const description = form.description?.slice(0, 150) || undefined
  return {
    title: form.title,
    description,
    alternates: { canonical: `${SITE_URL}${FORM_PATH_PREFIX}${form.slug}` },
    openGraph: { title: form.title, description, url: `${SITE_URL}${FORM_PATH_PREFIX}${form.slug}` },
    // 응답 수집용 페이지라 검색 노출은 막는다 (링크를 받은 사람만 들어오도록)
    robots: { index: false, follow: false },
  }
}

export default async function PublicFormPage({ params }: Props) {
  const form = await loadForm(params.slug)
  if (!form) notFound()

  const hasRequired = form.fields.some((f) => isInputField(f.type) && f.required)

  return (
    <main className="min-h-dvh bg-muted/40 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl space-y-4">
        <Card className="gap-0 py-0">
          <div className="h-2 bg-primary" aria-hidden="true" />
          <CardContent className="space-y-2 py-6 sm:px-6">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{form.title}</h1>
            {form.description && <p className="whitespace-pre-line text-muted-foreground">{form.description}</p>}
            {form.is_open && hasRequired && (
              <p className="border-t pt-3 text-xs text-muted-foreground">
                <span className="text-destructive">*</span> 표시는 필수 항목입니다.
              </p>
            )}
          </CardContent>
        </Card>

        {form.is_open ? (
          <FormRenderer form={form} />
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-muted">
                <Lock className="size-5 text-muted-foreground" />
              </span>
              <div>
                <p className="font-medium">응답이 마감된 폼입니다</p>
                <p className="mt-1 text-sm text-muted-foreground">더 이상 응답을 받지 않습니다.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
