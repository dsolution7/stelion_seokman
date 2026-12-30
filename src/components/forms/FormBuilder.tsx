'use client'

import { useEffect, useId, useState, useTransition } from 'react'
import Link from 'next/link'
import { Controller, FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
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
import { ChevronLeft, Copy, ExternalLink, Inbox, MoreVertical, Plus, Trash2 } from 'lucide-react'
import type { Form, FormFieldType, FormStatus } from '@/types/form.types'
import { builderSchema, builderValuesToPatch, formToBuilderValues, newField, type BuilderValues } from '@/lib/forms/schema'
import { BUILDER_FIELD_TYPES, FIELD_TYPE_LABELS } from '@/lib/forms/field-types'
import { FORM_STATUS_HINTS, FORM_STATUS_LABELS } from '@/lib/forms/status'
import { FORM_PATH_PREFIX, formPublicPath } from '@/lib/forms/url'
import { deleteFormAction, duplicateFormAction, updateFormAction } from '@/app/(dashboard)/dashboard/forms/actions'
import FieldEditor, { FieldError } from '@/components/forms/FieldEditor'
import FormShareDialog from '@/components/forms/FormShareDialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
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
} from '@/components/ui/dialog'
import { DateTimePicker } from '@/components/ui/date-time-picker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const ADD_ITEMS = Object.fromEntries(BUILDER_FIELD_TYPES.map((t) => [t, FIELD_TYPE_LABELS[t]]))

// 헤더의 주 동작(저장·게시) 버튼 색
const SAVE_BUTTON_CLASS = 'bg-emerald-500 text-white hover:bg-emerald-600'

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
  const [isDuplicating, startDuplicating] = useTransition()
  const [deleteOpen, setDeleteOpen] = useState(false)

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

  // 상태를 함께 주면 내용 저장과 상태 변경을 요청 한 번으로 처리한다 (저장만 되고 게시는 안 되는 중간 상태가 없다)
  const saveForm = (values: BuilderValues, status?: FormStatus) =>
    startSaving(async () => {
      const result = await updateFormAction(form.id, { ...builderValuesToPatch(values), ...(status && { status }) })
      if (!result.ok) {
        if (result.code === 'SLUG_TAKEN') {
          setError('slug', { message: '이미 사용 중인 주소입니다. 다른 주소를 입력해주세요.' }, { shouldFocus: true })
        }
        toast.error(result.error)
        return
      }
      setForm(result.data)
      reset(formToBuilderValues(result.data))
      toast.success(status ? `저장 후 ${FORM_STATUS_LABELS[status]} 상태로 바꿨습니다.` : '저장했습니다.')
    })

  const onSave = handleSubmit((values) => saveForm(values), () => toast.error('입력값을 확인해주세요.'))

  // 저장하지 않은 편집이 있으면 검증 후 함께 저장하며 상태를 바꾼다. 검증에 실패하면 상태도 바뀌지 않는다
  const changeStatus = (status: FormStatus) => {
    if (isDirty) {
      void handleSubmit((values) => saveForm(values, status), () => toast.error('입력값을 확인해주세요.'))()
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

  // 성공하면 서버 액션이 복사본 편집 화면으로 redirect한다. 저장된 내용을 복사하므로 편집 중인 변경은 포함되지 않는다
  const onDuplicate = () =>
    startDuplicating(async () => {
      const result = await duplicateFormAction(form.id)
      if (result && !result.ok) toast.error(result.error)
    })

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
            <Link href="/dashboard/forms/list" className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })} aria-label="설문 목록">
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
                  href={formPublicPath(form.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  <ExternalLink />
                  미리보기
                </a>
              )}
              {/* 게시 전에는 "임시저장"(상태 유지)과 "게시"(저장 후 바로 게시)로 나눈다. 게시 중이면 "저장" 하나다 */}
              {form.status !== 'published' && (
                <Button type="submit" variant="outline" size="sm" disabled={isSaving || isChangingStatus || !isDirty}>
                  {isSaving ? '저장 중…' : '임시저장'}
                </Button>
              )}
              {form.status === 'published' ? (
                <Button type="submit" size="sm" className={SAVE_BUTTON_CLASS} disabled={isSaving || !isDirty}>
                  {isSaving ? '저장 중…' : '저장'}
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  className={SAVE_BUTTON_CLASS}
                  disabled={isSaving || isChangingStatus}
                  onClick={() => changeStatus('published')}
                >
                  게시
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon-sm" aria-label="더보기" />}>
                  <MoreVertical />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem disabled={isDuplicating} onClick={onDuplicate}>
                    <Copy />
                    설문 복사
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                    <Trash2 />
                    삭제
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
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
                  <div className="flex items-center rounded-lg border focus-within:ring-[3px] focus-within:ring-ring/50">
                    <span className="truncate pl-2.5 font-mono text-xs text-muted-foreground">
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
                    disabled={isChangingStatus || isSaving}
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
                  <Controller
                    control={control}
                    name="close_at"
                    render={({ field: f }) => <DateTimePicker id="form-close" value={f.value} onChange={f.onChange} placeholder="마감 없음" />}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="form-success">제출 완료 문구</Label>
                  <Textarea id="form-success" rows={3} placeholder="응답이 제출되었습니다. 감사합니다." {...register('success_message')} />
                  <FieldError message={errors.success_message?.message} />
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>

        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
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
      </form>
    </FormProvider>
  )
}
