'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

/**
 * ترقيم الصفحات — منقول من «السهل ويب» (components/ui/pagination.tsx).
 *
 * عشرة سطور في الصفحة افتراضاً: الجدول يبقى بارتفاع ثابت مهما كثرت
 * البيانات، فلا تطول الصفحة ولا يضيع شريط الأدوات فوقها. ومن يريد أكثر
 * يرفع المقاس من القائمة، فيكبر الجدول بقدر ما طلب لا بقدر ما في القاعدة.
 */

/** عدد أزرار الصفحات الظاهرة معاً؛ ما زاد يُختصر بنقاط */
const MAX_PAGE_ITEMS = 7;

export const PAGE_SIZES = [10, 25, 50, 100] as const;

type PageItem = number | 'gap-start' | 'gap-end';

/**
 * الصفحات المعروضة حول الصفحة الحالية. القائمة الطويلة تُبقي دائماً
 * سبعة عناصر، فلا تتزحزح الأزرار تحت الإصبع وأنت تتنقّل.
 */
function buildPageItems(current: number, totalPages: number): PageItem[] {
  if (totalPages <= MAX_PAGE_ITEMS) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const middle = Math.min(Math.max(current, 4), totalPages - 3);
  return [
    1,
    middle > 4 ? 'gap-start' : 2,
    middle - 1,
    middle,
    middle + 1,
    middle < totalPages - 3 ? 'gap-end' : totalPages - 1,
    totalPages,
  ];
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  unit = 'سطر',
  className,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  /** وحدة العدّ في النصّ: بطاقة، لوح، زبون… */
  unit?: string;
  className?: string;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const clamp = (v: number) => Math.min(Math.max(1, v), totalPages);
  const current = clamp(page);
  const goTo = (target: number) => onPageChange(clamp(target));

  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  return (
    <nav
      aria-label="تنقّل بين الصفحات"
      className={cn('flex flex-wrap items-center justify-end gap-x-3 gap-y-2 pt-3', className)}
    >
      <div className="text-muted-foreground me-auto text-xs">
        <span className="num">{from}</span>–<span className="num">{to}</span> من{' '}
        <span className="num font-medium">{total}</span> {unit}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {/* الواجهة من اليمين لليسار: سهم «السابق» يشير يميناً */}
        <Button
          variant="outline"
          size="icon-sm"
          disabled={current <= 1}
          onClick={() => goTo(current - 1)}
          aria-label="الصفحة السابقة"
        >
          <ChevronRight className="size-4" />
        </Button>

        {buildPageItems(current, totalPages).map((item) => {
          if (typeof item !== 'number') {
            return (
              <span
                key={item}
                aria-hidden
                className="text-muted-foreground grid size-8 place-items-center"
              >
                <Ellipsis className="size-4" />
              </span>
            );
          }
          const isCurrent = item === current;
          return (
            <Button
              key={item}
              variant={isCurrent ? 'default' : 'ghost'}
              size="icon-sm"
              aria-current={isCurrent ? 'page' : undefined}
              aria-label={`صفحة ${item}`}
              onClick={() => goTo(item)}
              className={cn(
                'num min-w-8 px-2 text-xs',
                !isCurrent && 'text-foreground/75 hover:bg-primary/10 hover:text-primary',
              )}
            >
              {item}
            </Button>
          );
        })}

        <Button
          variant="outline"
          size="icon-sm"
          disabled={current >= totalPages}
          onClick={() => goTo(current + 1)}
          aria-label="الصفحة التالية"
        >
          <ChevronLeft className="size-4" />
        </Button>
      </div>

      {onPageSizeChange && (
        <Select
          value={String(pageSize)}
          onValueChange={(v) => onPageSizeChange(Number(v))}
        >
          <SelectTrigger size="sm" className="num w-[108px]" aria-label="عدد السطور في الصفحة">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)} className="num">
                {size} / صفحة
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </nav>
  );
}
