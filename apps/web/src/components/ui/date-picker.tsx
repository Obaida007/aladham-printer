'use client';

import * as React from 'react';
import { ar } from 'react-day-picker/locale';
import { CalendarDays, Clock, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

/**
 * منتقي التاريخ — منقول من «السهل ويب» (components/date-picker/DateTimePicker).
 *
 * كان البرنامج يستعمل `<input type="date">`، فيأتي التقويم من المتصفّح:
 * بلغة النظام لا بلغة البرنامج، وبمظهرٍ يختلف بين كروم وفايرفوكس وإيدج،
 * ولا يُطاوع سمات الواجهة الداكنة والفاتحة. هذا التقويم من البرنامج نفسه:
 * عربيّ، ويتبع ألوان الواجهة.
 *
 * وقيمته نصّ `YYYY-MM-DD` كما كان يعطي حقل المتصفّح تماماً (ومعه الساعة
 * حين `showTime`)، فما يصل إلى الخدمة لم يتبدّل حرفاً.
 */

export interface DatePickerProps {
  /** `YYYY-MM-DD`، أو `YYYY-MM-DDTHH:mm` حين `showTime` — والفراغ لا تاريخ */
  value: string;
  onChange: (value: string) => void;
  /** يُضيف اختيار الساعة والدقيقة تحت التقويم */
  showTime?: boolean;
  disabled?: boolean;
  /** زرّ المسح — يُطفأ حين يكون التاريخ إلزامياً */
  allowClear?: boolean;
  placeholder?: string;
  className?: string;
  id?: string;
  'aria-invalid'?: boolean;
  /** أيام لا تُختار — الماضي مثلاً */
  disabledDate?: (date: Date) => boolean;
}

const pad = (n: number) => String(n).padStart(2, '0');

const range = (length: number) => Array.from({ length }, (_, i) => pad(i));

const HOURS = range(24);
const MINUTES = range(60);

/**
 * `YYYY-MM-DD` يُقرأ يوماً محلّياً لا لحظةً عالمية: `new Date('2026-11-25')`
 * منتصفُ ليلٍ بتوقيت غرينتش، فيصير في بعض المناطق اليومَ الذي قبله.
 */
function parse(value: string): Date | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(value);
  if (!m) {
    const loose = new Date(value);
    return Number.isNaN(loose.getTime()) ? null : loose;
  }
  const d = new Date(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    Number(m[4] ?? 0),
    Number(m[5] ?? 0),
  );
  return Number.isNaN(d.getTime()) ? null : d;
}

/** يُعيد النصّ إلى الصورة التي تنتظرها الخدمة */
function serialize(date: Date, showTime: boolean): string {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return showTime ? `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}

/** ما يراه المستخدم: يوم/شهر/سنة كما في بقية الشاشات */
function display(date: Date, showTime: boolean): string {
  const day = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
  return showTime ? `${day} · ${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}

function TimeSelect({
  value,
  options,
  label,
  onValueChange,
}: {
  value: string;
  options: string[];
  label: string;
  onValueChange: (value: number) => void;
}) {
  return (
    <Select value={value} onValueChange={(next) => next && onValueChange(Number(next))}>
      <SelectTrigger className="num h-8 w-[68px]" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-56">
        {options.map((option) => (
          <SelectItem key={option} value={option} className="num">
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function DatePicker({
  value,
  onChange,
  showTime = false,
  disabled = false,
  allowClear = true,
  placeholder = 'اختر التاريخ',
  className,
  id,
  'aria-invalid': invalid,
  disabledDate,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const current = React.useMemo(() => parse(value), [value]);
  const [viewMonth, setViewMonth] = React.useState(() => current ?? new Date());

  // الفتح يقفز دائماً إلى شهر التاريخ المختار لا إلى الشهر الذي وقف عنده
  const handleOpenChange = (next: boolean) => {
    if (next) setViewMonth(current ?? new Date());
    setOpen(next);
  };

  // الساعة تُؤخذ من القيمة، ومن اللحظة الحالية حين لا قيمة بعد
  const timeBase = current ?? new Date();

  const selectDay = (day: Date) => {
    const next = new Date(day);
    if (showTime) {
      next.setHours(timeBase.getHours(), timeBase.getMinutes(), 0, 0);
      setViewMonth(day);
    }
    onChange(serialize(next, showTime));
    // مع الساعة تبقى اللوحة مفتوحة ليُكمل الاختيار
    if (!showTime) setOpen(false);
  };

  const setTime = (field: 'hours' | 'minutes', amount: number) => {
    const next = new Date(timeBase);
    if (field === 'hours') next.setHours(amount);
    else next.setMinutes(amount);
    onChange(serialize(next, true));
  };

  const text = current ? display(current, showTime) : '';
  const showClear = allowClear && !disabled && !!current;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <div className={cn('relative', className)}>
        <PopoverTrigger asChild disabled={disabled}>
          <Button
            type="button"
            id={id}
            variant="outline"
            aria-invalid={invalid}
            data-empty={!text}
            className={cn(
              'w-full justify-start gap-2 font-normal',
              'data-[empty=true]:text-muted-foreground',
              'aria-invalid:border-destructive aria-invalid:ring-destructive/25',
              showClear && 'pe-9',
            )}
          >
            <CalendarDays className="text-muted-foreground size-4 shrink-0" />
            <span className={cn('flex-1 truncate text-start', text && 'num')}>
              {text || placeholder}
            </span>
          </Button>
        </PopoverTrigger>

        {/* شقيق الزرّ لا ابنه: زرٌّ داخل زرّ لا يصحّ */}
        {showClear && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="مسح التاريخ"
            onClick={() => onChange('')}
            className="text-muted-foreground/80 hover:text-foreground absolute inset-y-0 end-0 flex w-9 items-center justify-center"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <PopoverContent className="p-0" align="start" dir="rtl">
        <Calendar
          mode="single"
          required
          locale={ar}
          dir="rtl"
          month={viewMonth}
          onMonthChange={setViewMonth}
          selected={current ?? undefined}
          onSelect={selectDay}
          disabled={disabledDate}
          // خانة أوسع من مقاس shadcn الأصلي: أسماء الأيام بالعربية أطول
          // من اختصاراتها الإنكليزية، وكانت تتزاحم في خانة ٢٨ بكسل
          className="p-3 [--cell-size:--spacing(9)]"
        />

        {showTime && (
          <div className="flex items-center gap-1.5 border-t px-3 py-2.5">
            <Clock className="text-muted-foreground size-4" />
            <TimeSelect
              label="الساعة"
              value={pad(timeBase.getHours())}
              options={HOURS}
              onValueChange={(v) => setTime('hours', v)}
            />
            <span className="text-muted-foreground">:</span>
            <TimeSelect
              label="الدقيقة"
              value={pad(timeBase.getMinutes())}
              options={MINUTES}
              onValueChange={(v) => setTime('minutes', v)}
            />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
