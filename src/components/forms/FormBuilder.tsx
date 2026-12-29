'use client'

import { useEffect, useId, useState, useTransition } from 'react'
import Link from 'next/link'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { toast } from 'sonner'
import { ChevronLeft, ExternalLink, Inbox, Plus, Save, Trash2 } from 'lucide-react'
import type { Form, FormFieldType, FormStatus } from '@/types/form.types'
import { builderSchema, builderValuesToPatch, formToBuilderValues, newField, type BuilderValues } from '@/lib/forms/schema'
import { BUILDER_FIELD_TYPES, FIELD_TYPE_LABELS } from '@/lib/forms/field-types'
import { FORM_STATUS_HINTS, FORM_STATUS_LABELS } from '@/lib/forms/status'
import { FORM_PATH_PREFIX } from '@/lib/forms/url'
import { SITE_URL } from '@/lib/site-config'
import { deleteFormAction, updateFormAction } from '@/app/(dashboard)/dashboard/forms/actions'
import FieldEditor, { FieldError } from '@/components/forms/FieldEditor'
import FormShareDialog from '@/components/forms/FormShareDialog'
import FormStatusBadge from '@/components/forms/FormStatusBadge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const ADD_ITEMS = Object.fromEntries(BUILDER_FIELD_TYPES.map((t) => [t, FIELD_TYPE_LABELS[t]]))

const STATUS_ACTIONS: { status: FormStatus; label: string }[] = [
  { status: 'draft', label: '초안으로' },
  { status: 'published', label: '게시하기' },
  { status: 'closed', label: '마감하기' },
]

export default function FormBuilder({ form: initialForm }: { form: Form }) {
  const [form, setForm] = useState(initialForm)
  const [isSaving, startSaving] = useTransition()
  const [isChangingStatus, startStatus] = useTransition()
  const [isDeleting, startDeleting] = useTransition()

  const methods = useForm<BuilderValues>({
    resolver: zodResolver(builderSchema),
    defaultValues: formToBuilderValues(initialForm),
  })
  const { control, register, handleSubmit, reset, setError, formState } = methods
  const { fields, append, insert, remove, move } = useFieldArray({ control, name: 'fields', keyName: 'key' })
  const { isDirty, errors } = formState
  const title = useWatch({ control, name: 'title' })

  // 저장하지 않은 변경이 있으면 탭을 닫거나 새로고침할 때 경고한다
  useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  const onSave = handleSubmit((values) =>
    startSaving(async () => {
      const result = await updateFormAction(form.id, builderValuesToPatch(values))
      if (!result.ok) {
        if (result.code === 'SLUG_TAKEN') {
          setError('slug', { message: '이미 사용 중인 주소입니다. 다른 주소를 입력해주세요.' }, { shouldFocus: true })
        }
        toast.error(result.error)
        return
      }
      setForm(result.data)
      reset(formToBuilderValues(result.data))
      toast.success('저장했습니다.')
    }),
    () => toast.error('입력값을 확인해주세요.'),
  )

  // 상태 변경은 내용 저장과 분리한다. 저장 안 된 편집이 섞여 게시되지 않게 먼저 저장을 요구한다
  const changeStatus = (status: FormStatus) => {
    if (isDirty) {
      toast.error('저장하지 않은 변경이 있습니다. 먼저 저장해주세요.')
      return
    }
    startStatus(async () => {
      const result = await updateFormAction(form.id, { status })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setForm(result.data)
      toast.success(`${FORM_STATUS_LABELS[status]} 상태로 바꿨습니다.`)
    })
  }

  const onDelete = () =>
    startDeleting(async () => {
      // 성공하면 서버 액션이 목록으로 redirect하므로 실패만 처리한다
      const result = await deleteFormAction(form.id)
      if (result && !result.ok) toast.error(result.error)
    })

  // dnd-kit이 만드는 aria id가 SSR과 클라이언트에서 어긋나 hydration 경고가 나지 않게 고정한다
  const dndId = useId()
  // 클릭과 드래그를 구분하려고 8px 이상 움직여야 시작한다. 키보드(스페이스 + 방향키)로도 옮길 수 있다
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    move(
      fields.findIndex((f) => f.id === active.id),
      fields.findIndex((f) => f.id === over.id),
    )
  }

  const duplicate = (index: number) => {
    const source = methods.getValues(`fields.${index}`)
    // 응답의 fieldId와 이어지는 값이라 복제본에는 새 id를 준다
    insert(index + 1, { ...source, id: crypto.randomUUID(), options: source.options ? [...source.options] : undefined })
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSave} className="mx-auto max-w-6xl" noValidate>
        {/* 긴 폼에서도 저장 버튼에 바로 닿도록 상단에 붙인다. 레이아웃 main의 여백만큼 음수 마진으로 넓힌다 */}
        <div className="sticky top-14 z-20 -mx-4 -mt-6 mb-6 border-b bg-background/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8 md:top-0 lg:-mt-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2">
            <Link href="/dashboard/forms" className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })} aria-label="폼 목록">
              <ChevronLeft />
            </Link>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <h1 className="truncate font-semibold">{title || '제목 없는 폼'}</h1>
              <FormStatusBadge status={form.status} />
            </div>
            <span className="hidden text-xs text-muted-foreground sm:inline" aria-live="polite">
              {isDirty ? '저장하지 않은 변경' : '저장됨'}
            </span>
            <div className="flex items-center gap-2">
              <Link href={`/dashboard/responses?form=${form.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                <Inbox />
                응답
              </Link>
              <FormShareDialog slug={form.slug} title={form.title} isPublished={form.status === 'published'} />
              {form.status === 'published' && (
                <a
                  href={`${FORM_PATH_PREFIX}${form.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  <ExternalLink />
                  열기
                </a>
              )}
              <Button type="submit" size="sm" disabled={isSaving || !isDirty}>
                <Save />
                {isSaving ? '저장 중…' : '저장'}
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>기본 정보</CardTitle>
                <CardDescription>응답자가 폼 맨 위에서 보게 되는 내용입니다.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="form-title">폼 제목</Label>
                  <Input id="form-title" aria-invalid={!!errors.title} {...register('title')} />
                  <FieldError message={errors.title?.message} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="form-description">설명</Label>
                  <Textarea id="form-description" rows={3} placeholder="응답자에게 보여 줄 안내 (선택)" {...register('description')} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="form-slug">공개 주소</Label>
                  <div className="flex items-center rounded-lg border focus-within:ring-3 focus-within:ring-ring/50">
                    <span className="truncate pl-2.5 font-mono text-xs text-muted-foreground">
                      {SITE_URL}
                      {FORM_PATH_PREFIX}
                    </span>
                    <Input
                      id="form-slug"
                      className="border-0 pl-0.5 font-mono shadow-none focus-visible:ring-0"
                      aria-invalid={!!errors.slug}
                      autoCapitalize="none"
                      spellCheck={false}
                      {...register('slug', { setValueAs: (v: string) => v.trim().toLowerCase() })}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">주소를 바꾸면 이전 링크와 QR 코드는 더 이상 열리지 않습니다.</p>
                  <FieldError message={errors.slug?.message} />
                </div>
              </CardContent>
            </Card>

            <section className="space-y-3" aria-labelledby="questions-heading">
              <div className="flex items-baseline justify-between">
                <h2 id="questions-heading" className="text-sm font-semibold">
                  질문
                </h2>
                <span className="text-xs tabular-nums text-muted-foreground">{fields.length} / 100</span>
              </div>
              {fields.length === 0 && (
                <p className="rounded-xl border border-dashed bg-background p-8 text-center text-sm text-muted-foreground">
                  아직 질문이 없습니다. 아래에서 받고 싶은 정보를 추가해보세요.
                </p>
              )}
              <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                  {fields.map((field, index) => (
                    <FieldEditor
                      key={field.key}
                      id={field.id}
                      index={index}
                      onDuplicate={duplicate}
                      onRemove={remove}
                    />
                  ))}
                </SortableContext>
              </DndContext>
              <FieldError message={errors.fields?.message ?? errors.fields?.root?.message} />
              <Select
                items={ADD_ITEMS}
                value={null}
                onValueChange={(v) => v && append(newField(v as FormFieldType))}
              >
                <SelectTrigger
                  className="h-10 w-full justify-center border-dashed bg-background"
                  aria-label="질문 추가"
                  disabled={fields.length >= 100}
                >
                  <Plus />
                  <SelectValue placeholder="질문 추가" />
                </SelectTrigger>
                <SelectContent>
                  {BUILDER_FIELD_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {FIELD_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-20">
            <Card>
              <CardHeader>
                <CardTitle>게시 상태</CardTitle>
                <CardDescription>{FORM_STATUS_HINTS[form.status]}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {STATUS_ACTIONS.filter((a) => a.status !== form.status).map((a) => (
                  <Button
                    key={a.status}
                    type="button"
                    size="sm"
                    variant={a.status === 'published' ? 'default' : 'outline'}
                    disabled={isChangingStatus}
                    onClick={() => changeStatus(a.status)}
                  >
                    {a.label}
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>응답 설정</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="form-max">최대 응답 수</Label>
                  <Input id="form-max" inputMode="numeric" placeholder="제한 없음" aria-invalid={!!errors.max_responses} {...register('max_responses')} />
                  <FieldError message={errors.max_responses?.message} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="form-close">마감 일시 (한국 시간)</Label>
                  <Input id="form-close" type="datetime-local" {...register('close_at')} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="form-success">제출 완료 문구</Label>
                  <Textarea id="form-success" rows={3} placeholder="응답이 제출되었습니다. 감사합니다." {...register('success_message')} />
                  <FieldError message={errors.success_message?.message} />
                </div>
              </CardContent>
            </Card>

            <Card className="ring-destructive/20">
              <CardHeader>
                <CardTitle>폼 삭제</CardTitle>
                <CardDescription>받은 응답까지 함께 삭제되며 되돌릴 수 없습니다.</CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog>
                  <DialogTrigger render={<Button type="button" variant="destructive" size="sm" />}>
                    <Trash2 />
                    삭제
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>폼을 삭제할까요?</DialogTitle>
                      <DialogDescription>
                        &lsquo;{form.title}&rsquo; 폼과 지금까지 받은 응답이 모두 삭제되며 되돌릴 수 없습니다.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <DialogClose render={<Button type="button" variant="outline" />}>취소</DialogClose>
                      <Button type="button" variant="destructive" disabled={isDeleting} onClick={onDelete}>
                        삭제
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </aside>
        </div>
      </form>
    </FormProvider>
  )
}
