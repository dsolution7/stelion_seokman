'use client'

import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Copy, GripVertical, Plus, Trash2, X } from 'lucide-react'
import type { FormFieldType } from '@/types/form.types'
import type { BuilderValues } from '@/lib/forms/schema'
import { cn } from '@/lib/utils'
import { BUILDER_FIELD_TYPES, FIELD_TYPE_LABELS, hasOptions, isInputField } from '@/lib/forms/field-types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

interface FieldEditorProps {
  // 필드 id(uuid). 드래그 중에도 바뀌지 않아 sortable 식별자로 쓴다
  id: string
  index: number
  onDuplicate: (index: number) => void
  onRemove: (index: number) => void
}

const TYPE_ITEMS = Object.fromEntries(BUILDER_FIELD_TYPES.map((t) => [t, FIELD_TYPE_LABELS[t]]))

export function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null
}

export default function FieldEditor({ id, index, onDuplicate, onRemove }: FieldEditorProps) {
  const { control, register, setValue, getValues, formState } = useFormContext<BuilderValues>()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id })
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

  // 편집 중인 카드를 구분할 수 있게 포커스가 안에 있으면 테두리를 진하게 한다
  // React 18에서는 Card(함수 컴포넌트)에 ref를 못 달아서 sortable 노드는 바깥 div가 맡는다
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cn(isDragging && 'relative z-10 opacity-90')}>
      <Card size="sm" className={cn('transition-shadow focus-within:ring-2 focus-within:ring-ring/60', isDragging && 'shadow-lg')}>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex shrink-0 items-center sm:h-8">
              {/* 입력창 안에서 드래그가 시작되지 않도록 핸들에만 리스너를 건다 */}
              <button
                type="button"
                ref={setActivatorNodeRef}
                aria-label="순서 변경"
                className="flex size-7 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted active:cursor-grabbing"
                {...attributes}
                {...listeners}
              >
                <GripVertical className="size-4" />
              </button>
              <span className="hidden w-5 text-center text-xs font-medium tabular-nums text-muted-foreground sm:block">{index + 1}</span>
            </div>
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
    </div>
  )
}
