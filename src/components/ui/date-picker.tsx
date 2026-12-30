"use client"

import { useState } from "react"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface DatePickerProps {
  /** 'YYYY-MM-DD' (비어 있으면 '') */
  value: string
  onChange: (value: string) => void
  id?: string
  placeholder?: string
  className?: string
  "aria-invalid"?: boolean
}

// 'YYYY-MM-DD'를 Date로 바꿀 때 new Date(str)(UTC 해석)을 쓰면 시간대에 따라 하루가 밀리므로 로컬 날짜로 직접 만든다
const parse = (value: string) => {
  const [y, m, d] = value.split("-").map(Number)
  return y && m && d ? new Date(y, m - 1, d) : undefined
}
const format = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

function DatePicker({ value, onChange, id, placeholder = "날짜 선택", className, ...props }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const selected = parse(value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-invalid={props["aria-invalid"]}
            className={cn("w-fit justify-start gap-2 font-normal", !selected && "text-muted-foreground", className)}
          />
        }
      >
        <CalendarIcon />
        {selected ? `${selected.getFullYear()}년 ${selected.getMonth() + 1}월 ${selected.getDate()}일` : placeholder}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={(date) => {
            onChange(date ? format(date) : "")
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker }
