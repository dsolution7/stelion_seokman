'use client'

import { useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2 } from 'lucide-react'
import type { FormField, PublicForm } from '@/types/form.types'
import {
  answerKey,
  buildAnswerSchema,
  defaultAnswer,
  HONEYPOT_NAME,
  toSubmitAnswers,
  type AnswerValues,
} from '@/lib/forms/answers'
import { isInputField } from '@/lib/forms/field-types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const SUBMIT_ERRORS: Record<string, string> = {
  FORM_CLOSED: '응답이 마감된 폼입니다.',
  FORM_FULL: '선착순 인원이 모두 찼습니다.',
  FORM_NOT_FOUND: '더 이상 응답을 받지 않는 폼입니다.',
}

export default function FormRenderer({ form }: { form: PublicForm }) {
  const schema = useMemo(() => buildAnswerSchema(form.fields), [form.fields])
  const defaultValues = useMemo(
    () => Object.fromEntries(form.fields.map((f, i) => [answerKey(i), defaultAnswer(f)])),
    [form.fields]
  )
  const { control, register, handleSubmit, formState } = useForm<AnswerValues>({
    resolver: zodResolver(schema),
    defaultValues,
  })
  const [honeypot, setHoneypot] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    try {
      const res = await fetch(`/api/forms/${encodeURIComponent(form.slug)}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: toSubmitAnswers(form.fields, values), [HONEYPOT_NAME]: honeypot }),
      })
      const body: unknown = await res.json().catch(() => null)
      if (!res.ok) {
        const { error, code } = (body ?? {}) as { error?: string; code?: string }
        setSubmitError((code && SUBMIT_ERRORS[code]) || error || '제출하지 못했습니다. 잠시 후 다시 시도해주세요.')
        return
      }
      setDone(form.success_message || '응답이 제출되었습니다. 감사합니다.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setSubmitError('네트워크 오류로 제출하지 못했습니다. 연결을 확인해주세요.')
    }
  })

  if (done) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10">
            <CheckCircle2 className="size-6 text-emerald-400" />
          </span>
          <div className="space-y-1">
            <p className="text-lg font-semibold">제출 완료</p>
            <p className="whitespace-pre-line text-muted-foreground">{done}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {form.fields.map((field, index) => {
        const name = answerKey(index)
        const error = formState.errors[name]?.message
        const id = `q-${index}`

        if (!isInputField(field.type)) return <DisplayBlock key={field.id} field={field} />

        return (
          <Card
            key={field.id}
            className={cn('transition-shadow focus-within:ring-2 focus-within:ring-ring/60', error && 'ring-destructive/50')}
          >
            <CardContent className="space-y-3 sm:px-6">
              <div className="space-y-1">
                <Label htmlFor={field.type === 'radio' || field.type === 'checkbox' ? undefined : id} className="text-base font-medium">
                  {field.label}
                  {field.required && <span className="text-destructive" aria-label="필수">*</span>}
                </Label>
                {field.description && <p className="whitespace-pre-line text-sm text-muted-foreground">{field.description}</p>}
              </div>

              {field.type === 'short_text' && <Input id={id} aria-invalid={!!error} {...register(name)} />}
              {field.type === 'long_text' && <Textarea id={id} rows={4} aria-invalid={!!error} {...register(name)} />}
              {field.type === 'email' && (
                <Input id={id} type="email" autoComplete="email" aria-invalid={!!error} {...register(name)} />
              )}
              {field.type === 'phone' && (
                <Input id={id} type="tel" autoComplete="tel" placeholder="010-1234-5678" aria-invalid={!!error} {...register(name)} />
              )}
              {field.type === 'date' && (
                <Controller
                  control={control}
                  name={name}
                  render={({ field: f }) => (
                    <DatePicker id={id} value={typeof f.value === 'string' ? f.value : ''} onChange={f.onChange} aria-invalid={!!error} />
                  )}
                />
              )}

              {field.type === 'radio' && (
                <Controller
                  control={control}
                  name={name}
                  render={({ field: f }) => (
                    <RadioGroup value={typeof f.value === 'string' ? f.value : ''} onValueChange={(v) => f.onChange(v)} aria-label={field.label}>
                      {field.options?.map((opt, j) => (
                        <Label key={j} className="cursor-pointer font-normal">
                          <RadioGroupItem value={opt} id={`${id}-${j}`} />
                          {opt}
                        </Label>
                      ))}
                    </RadioGroup>
                  )}
                />
              )}

              {field.type === 'checkbox' && (
                <Controller
                  control={control}
                  name={name}
                  render={({ field: f }) => {
                    const selected = Array.isArray(f.value) ? f.value : []
                    return (
                      <div className="space-y-2" role="group" aria-label={field.label}>
                        {field.options?.map((opt, j) => (
                          <Label key={j} className="cursor-pointer font-normal">
                            <Checkbox
                              checked={selected.includes(opt)}
                              onCheckedChange={(checked) =>
                                // 선택 순서가 아니라 선택지 순서로 저장해 응답끼리 비교하기 쉽게 한다
                                f.onChange(field.options!.filter((o) => (o === opt ? checked : selected.includes(o))))
                              }
                            />
                            {opt}
                          </Label>
                        ))}
                      </div>
                    )
                  }}
                />
              )}

              {field.type === 'dropdown' && (
                <Controller
                  control={control}
                  name={name}
                  render={({ field: f }) => (
                    <Select value={typeof f.value === 'string' && f.value ? f.value : null} onValueChange={(v) => f.onChange(v ?? '')}>
                      <SelectTrigger id={id} className="w-full sm:w-72" aria-invalid={!!error}>
                        <SelectValue placeholder="선택해주세요" />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((opt, j) => (
                          <SelectItem key={j} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              )}

              {field.type === 'consent' && (
                <Controller
                  control={control}
                  name={name}
                  render={({ field: f }) => (
                    <Label className="cursor-pointer font-normal">
                      <Checkbox checked={f.value === true} onCheckedChange={(checked) => f.onChange(checked)} />
                      동의합니다
                    </Label>
                  )}
                />
              )}

              {typeof error === 'string' && <p className="text-sm text-destructive">{error}</p>}
            </CardContent>
          </Card>
        )
      })}

      {/* 사람에게는 숨기고 스크린리더·자동완성에서도 제외한다 */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          웹사이트
          <input tabIndex={-1} autoComplete="off" name={HONEYPOT_NAME} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      {submitError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {submitError}
        </p>
      )}
      <div className="flex justify-end pt-2">
        <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-32" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? '제출 중…' : '제출'}
        </Button>
      </div>
    </form>
  )
}

function DisplayBlock({ field }: { field: FormField }) {
  if (field.type === 'image' && field.imageUrl) {
    return (
      // 소유자가 입력한 임의 외부 주소라 next/image 도메인 허용 목록에 넣을 수 없다
      // eslint-disable-next-line @next/next/no-img-element
      <img src={field.imageUrl} alt={field.label} className="w-full rounded-xl" loading="lazy" />
    )
  }
  return (
    <div className="space-y-1 border-l-2 border-primary pl-3 pt-1 mt-6">
      <h2 className="text-lg font-semibold">{field.label}</h2>
      {field.description && <p className="whitespace-pre-line text-sm text-muted-foreground">{field.description}</p>}
    </div>
  )
}
