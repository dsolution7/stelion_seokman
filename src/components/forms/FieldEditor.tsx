'use client'

import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { ArrowDown, ArrowUp, Copy, Plus, Trash2, X } from 'lucide-react'
import type { FormFieldType } from '@/types/form.types'
import type { BuilderValues } from '@/lib/forms/schema'
import { BUILDER_FIELD_TYPES, FIELD_TYPE_LABELS, hasOptions, isInputField } from '@/lib/forms/field-types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

interface FieldEditorProps {
  index: number
  total: number
  onMove: (from: number, to: number) => void
  onDuplicate: (index: number) => void
  onRemove: (index: number) => void
}

const TYPE_ITEMS = Object.fromEntries(BUILDER_FIELD_TYPES.map((t) => [t, FIELD_TYPE_LABELS[t]]))

export function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null
}

export default function FieldEditor({ index, total, onMove, onDuplicate, onRemove }: FieldEditorProps) {
  const { control, register, setValue, getValues, formState } = useFormContext<BuilderValues>()
  const type = useWatch({ control, name: `fields.${index}.type` })
  const options = useWatch({ control, name: `fields.${index}.options` }) ?? []
  const errors = formState.errors.fields?.[index]

  const changeType = (next: FormFieldType) => {
    setValue(`fields.${index}.type`, next, { shouldDirty: true })
    // 선택형으로 바꿨는데 선택지가 비어 있으면 하나 채워 준다 (이전 선택지는 그대로 재사용)
    if (hasOptions(next) && !getValues(`fields.${index}.options`)?.length) {
      setValue(`fields.${index}.options`, ['옵션 1'], { shouldDirty: true })
    }
  }

  const setOptions = (next: string[]) => setValue(`fields.${index}.options`, next, { shouldDirty: true, shouldValidate: formState.isSubmitted })

  const isSection = type === 'section'
  const isImage = type === 'image'

  return (
    // 편집 중인 카드를 구분할 수 있게 포커스가 안에 있으면 테두리를 진하게 한다
    <Card size="sm" className="transition-shadow focus-within:ring-2 focus-within:ring-ring/60">
      <CardContent className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <span className="hidden h-8 w-7 shrink-0 items-center justify-center text-xs font-medium tabular-nums text-muted-foreground sm:flex">
            {index + 1}
          </span>
          <div className="flex-1 space-y-1">
            <Input
              placeholder={isSection ? '구분 제목' : isImage ? '이미지 설명 (대체 텍스트)' : '질문'}
              aria-label="질문 제목"
              aria-invalid={!!errors?.label}
              {...register(`fields.${index}.label`)}
            />
            <FieldError message={errors?.label?.message} />
          </div>
          <Select items={TYPE_ITEMS} value={type} onValueChange={(v) => v && changeType(v as FormFieldType)}>
            <SelectTrigger className="w-full sm:w-52" aria-label="질문 유형">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BUILDER_FIELD_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {FIELD_TYPE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!isImage && (
          <Textarea
            placeholder="설명 (선택)"
            aria-label="질문 설명"
            rows={2}
            {...register(`fields.${index}.description`)}
          />
        )}

        {isImage && (
          <div className="space-y-1">
            <Input
              placeholder="https://… 이미지 주소"
              aria-label="이미지 주소"
              aria-invalid={!!errors?.imageUrl}
              {...register(`fields.${index}.imageUrl`)}
            />
            <FieldError message={errors?.imageUrl?.message} />
          </div>
        )}

        {hasOptions(type) && (
          <div className="space-y-2">
            {options.map((_, j) => (
              <div key={j} className="flex items-center gap-2">
                <span className="w-5 text-center text-xs text-muted-foreground">{j + 1}</span>
                <Input aria-label={`선택지 ${j + 1}`} {...register(`fields.${index}.options.${j}`)} />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`선택지 ${j + 1} 삭제`}
                  disabled={options.length <= 1}
                  onClick={() => setOptions(options.filter((__, k) => k !== j))}
                >
                  <X />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={options.length >= 50}
              onClick={() => setOptions([...options, `옵션 ${options.length + 1}`])}
            >
              <Plus />
              선택지 추가
            </Button>
            <FieldError
              message={
                errors?.options?.message ??
                (Array.isArray(errors?.options) ? errors.options.find((e) => e?.message)?.message : undefined)
              }
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          {isInputField(type) ? (
            <Controller
              control={control}
              name={`fields.${index}.required`}
              render={({ field }) => (
                <Label className="cursor-pointer">
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                  필수
                </Label>
              )}
            />
          ) : (
            <span className="text-xs text-muted-foreground">응답을 받지 않는 표시용 블록</span>
          )}
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="icon-sm" aria-label="위로" disabled={index === 0} onClick={() => onMove(index, index - 1)}>
              <ArrowUp />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="아래로" disabled={index === total - 1} onClick={() => onMove(index, index + 1)}>
              <ArrowDown />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="복제" onClick={() => onDuplicate(index)}>
              <Copy />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="삭제" onClick={() => onRemove(index)}>
              <Trash2 />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
