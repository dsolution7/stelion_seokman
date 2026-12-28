import { notFound } from 'next/navigation'
import { getForm } from '@/lib/forms/api'
import FormBuilder from '@/components/forms/FormBuilder'

export default async function FormEditPage({ params }: { params: { id: string } }) {
  // 남의 폼 id는 cms.api가 소유자 조건으로 404를 주므로 여기서도 존재하지 않는 것으로 취급한다
  const form = await getForm(params.id)
  if (!form) notFound()

  return <FormBuilder form={form} />
}
