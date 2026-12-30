"use client"

import { useEffect, useRef, useState } from "react"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface DateTimePickerProps {
  /** 'YYYY-MM-DDTHH:mm' (datetime-local과 같은 형식, 비어 있으면 ''). 시간대 변환은 호출하는 쪽 몫이다 */
  value: string
  onChange: (value: string) => void
  id?: string
  placeholder?: string
  className?: string
}

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 60 }, (_, i) => i)
const pad = (n: number) => String(n).padStart(2, "0")

// new Date(str)은 UTC로 해석돼 하루가 밀릴 수 있어 문자열을 직접 나눠 로컬 날짜로 만든다
function parse(value: string) {
  const [date = "", time = ""] = value.split("T")
  const [y, m, d] = date.split("-").map(Number)
  // 빈 문자열은 split해도 Number("")가 0이 되어 ?? 기본값이 먹지 않으므로 값이 있을 때만 나눈다
  const [hh, mm] = time ? time.split(":").map(Number) : []
  return {
    date: y && m && d ? new Date(y, m - 1, d) : undefined,
    hour: hh ?? 23,
    minute: mm ?? 59,
  }
}
const stringify = (date: Date, hour: number, minute: number) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(hour)}:${pad(minute)}`

function TimeColumn({ label, items, selected, onSelect }: { label: string; items: number[]; selected: number; onSelect: (n: number) => void }) {
  const listRef = useRef<HTMLDivElement>(null)

  // 열릴 때 한 번만 선택값이 보이게 맞춘다. scrollIntoView는 바깥 스크롤까지 움직여 이 목록의 scrollTop만 바꾼다
  useEffect(() => {
    const list = listRef.current
    const active = list?.querySelector<HTMLElement>("[data-selected=true]")
    if (list && active) list.scrollTop = active.offsetTop - list.clientHeight / 2 + active.clientHeight / 2
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex w-14 flex-col">
      <p className="px-1 pb-1 text-center text-xs text-muted-foreground">{label}</p>
      <div ref={listRef} className="relative flex max-h-60 flex-col gap-0.5 overflow-y-auto">
        {items.map((n) => (
          <button
            key={n}
            type="button"
            data-selected={n === selected}
            onClick={() => onSelect(n)}
            className={cn(
              "rounded-md py-1.5 text-sm hover:bg-muted",
              n === selected && "bg-primary text-primary-foreground hover:bg-primary"
            )}
          >
            {pad(n)}
          </button>
        ))}
      </div>
    </div>
  )
}

function DateTimePicker({ value, onChange, id, placeholder = "날짜·시간 선택", className }: DateTimePickerProps) {
  const [open, setOpen] = useState(false)
  const { date, hour, minute } = parse(value)

  // 시간만 먼저 고르면 오늘 날짜로 시작한다
  const commit = (d: Date | undefined, h: number, m: number) => onChange(stringify(d ?? new Date(), h, m))

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            className={cn("w-full justify-start gap-2 font-normal", !date && "text-muted-foreground", className)}
          />
        }
      >
        <CalendarIcon />
        {date
          ? `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 ${pad(hour)}:${pad(minute)}`
          : placeholder}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <div className="flex">
          <Calendar mode="single" selected={date} defaultMonth={date} onSelect={(d) => d && commit(d, hour, minute)} />
          <div className="flex gap-1 border-l p-3">
            <TimeColumn label="시" items={HOURS} selected={hour} onSelect={(h) => commit(date, h, minute)} />
            <TimeColumn label="분" items={MINUTES} selected={minute} onSelect={(m) => commit(date, hour, m)} />
          </div>
        </div>
        <div className="flex justify-between border-t px-3 py-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => { onChange(""); setOpen(false) }}>
            삭제
          </Button>
          <Button type="button" size="sm" onClick={() => setOpen(false)}>
            확인
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DateTimePicker }
