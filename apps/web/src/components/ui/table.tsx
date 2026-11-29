'use client';

import * as React from 'react';
import { ChevronDown, ChevronUp, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * الجدول — منقول من «السهل ويب» (components/ui/data-table/data-table.tsx)
 * بلا @tanstack/react-table: هذا البرنامج يرسم صفوفه بنفسه، فالمنقول هو
 * التنسيق وعملياته لا محرّك الجدول.
 */

/** فاصل رأسي بين الخانات — يُسهّل تتبّع العمود في جدول عريض */
const CELL_SEPARATOR = 'border-e border-border/50 last:border-e-0';

/**
 * ألوان الجدول، مجموعة لكل سمة، تُعلَن مرة واحدة على حاوية التمرير.
 * كل لون معتم (opaque) حتى تستطيع الخانة المثبَّتة أن تطليه فتحجب ما يمرّ تحتها.
 */
const PALETTE = cn(
  '[--dt-row:var(--card)]',
  '[--dt-stripe:color-mix(in_oklab,var(--muted)_55%,var(--card))]',
  '[--dt-hover:color-mix(in_oklab,var(--primary)_10%,var(--card))]',
  '[--dt-selected:color-mix(in_oklab,var(--primary)_16%,var(--card))]',
  '[--dt-head-bg:color-mix(in_oklab,var(--muted)_85%,var(--card))]',
  '[--dt-head-fg:var(--foreground)]',
  'dark:[--dt-row:var(--card)]',
  'dark:[--dt-stripe:color-mix(in_oklab,var(--foreground)_5%,var(--card))]',
  'dark:[--dt-hover:color-mix(in_oklab,var(--foreground)_12%,var(--card))]',
  'dark:[--dt-selected:color-mix(in_oklab,var(--primary)_22%,var(--card))]',
  'dark:[--dt-head-bg:var(--muted)]',
  'dark:[--dt-head-fg:color-mix(in_oklab,var(--foreground)_88%,var(--muted))]',
);

/**
 * حاوية الجدول: إطار وتمرير وألوان. الرأس يلتصق أعلاها عند التمرير،
 * فيبقى اسم العمود ظاهراً مهما طال الجدول.
 */
/**
 * ارتفاع الصفّ، وما فوق الصفوف: الرأس (36) وحدّا الحاوية (2) وشريط التمرير
 * الأفقي الذي يظهر أسفل الجداول العريضة (~10). تُحسب بهذه أدنى ارتفاع.
 */
const ROW_H = '2.5625rem'; /* 41px */
const CHROME_H = '3rem'; /* 48px */

function TableShell({
  className,
  maxHeight,
  /**
   * أدنى عدد صفوف يحجز الجدول ارتفاعها دائماً.
   *
   * بدونه كان الجدول يقصر ويطول مع كل بحث: ثلاث نتائج تجعله شريطاً نحيفاً
   * وشريط الترقيم يقفز إلى منتصف الشاشة، ثم يعود مع مسح البحث. حجز ارتفاع
   * عشرة صفوف يُثبّت الصفحة فلا يتحرّك شيء تحت الإصبع.
   */
  minRows = 10,
  children,
  ...props
}: React.ComponentProps<'div'> & { maxHeight?: string; minRows?: number }) {
  return (
    <div
      data-slot="table-shell"
      style={{
        minHeight: `calc(${minRows} * ${ROW_H} + ${CHROME_H})`,
        ...(maxHeight ? { maxHeight } : {}),
      }}
      className={cn(
        'scroll-slim bg-(--dt-row) relative w-full overflow-auto rounded-lg border shadow-xs',
        "[&_[data-slot='table-container']]:overflow-visible",
        PALETTE,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function Table({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    // اللوحة تُعلَن هنا أيضاً لا على TableShell وحدها، فيعمل أي جدول
    // بنفس التنسيق سواء وُضع داخل الحاوية أو داخل بطاقة عادية.
    <div
      data-slot="table-container"
      className={cn('scroll-slim relative w-full overflow-x-auto', PALETTE)}
    >
      <table
        data-slot="table"
        className={cn('w-full caption-bottom text-sm tabular-nums', className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn('sticky top-0 z-20', className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        'bg-(--dt-head-bg)/60 border-t font-medium [&>tr]:last:border-b-0 [&>tr]:hover:bg-transparent',
        className,
      )}
      {...props}
    />
  );
}

/**
 * الصفّ يطلي متغيّراً واحداً `--row-bg`، وكل حالة توجّهه إلى لون من اللوحة:
 * عادي، مخطَّط (الصفوف الزوجية)، تحت المؤشّر، مختار.
 */
function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'border-border/60 h-9 border-b transition-colors duration-150',
        'bg-(--row-bg) hover:bg-(--row-bg) data-[state=selected]:bg-(--row-bg)',
        '[--row-bg:var(--dt-row)]',
        'even:[--row-bg:var(--dt-stripe)]',
        'hover:[--row-bg:var(--dt-hover)]',
        'data-[state=selected]:[--row-bg:var(--dt-selected)]',
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'text-(color:--dt-head-fg) bg-(--dt-head-bg) h-9 px-2.5 text-right align-middle text-xs font-semibold whitespace-nowrap select-none',
        // الحدّ السفلي ينزلق تحت الرأس اللاصق عند التمرير؛ الظلّ الداخلي يبقى
        'shadow-[inset_0_-1px_0_var(--border)]',
        CELL_SEPARATOR,
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn('px-2.5 py-1 text-right align-middle', CELL_SEPARATOR, className)}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn('text-muted-foreground mt-4 text-sm', className)}
      {...props}
    />
  );
}

/** صفّ الفراغ داخل الجدول — بدل إخفاء الجدول كلّه فتضيع رؤوس أعمدته */
function TableEmpty({
  colSpan,
  children = 'لا توجد بيانات',
}: {
  colSpan: number;
  children?: React.ReactNode;
}) {
  return (
    <TableRow className="hover:bg-(--row-bg)">
      <TableCell colSpan={colSpan} className="h-32 border-e-0 text-center">
        <div className="text-muted-foreground flex flex-col items-center justify-center gap-1.5">
          <Inbox className="size-9 opacity-40" strokeWidth={1} />
          <span className="text-sm font-medium">{children}</span>
        </div>
      </TableCell>
    </TableRow>
  );
}

export type SortDir = 'asc' | 'desc' | null;

/**
 * رأس عمود قابل للفرز — منقول عن ColumnHeader في «السهل ويب».
 * النقر على الاسم يدوّر: تنازلي ← تصاعدي ← بلا فرز.
 */
function SortableHead({
  title,
  dir = null,
  onSort,
  className,
  align = 'start',
  ...props
  // `dir` و`align` سمتان أصليتان في <th>، فتُستبعدان لئلا تتعارض أنواعهما
}: Omit<React.ComponentProps<'th'>, 'title' | 'dir' | 'align'> & {
  title: React.ReactNode;
  dir?: SortDir;
  onSort: (dir: SortDir) => void;
  align?: 'start' | 'end' | 'center';
}) {
  const isAsc = dir === 'asc';
  const isDesc = dir === 'desc';
  const sorted = isAsc || isDesc;

  const cycle = () => onSort(isDesc ? 'asc' : isAsc ? null : 'desc');

  return (
    <TableHead
      className={cn('group/th', sorted && 'text-primary', className)}
      aria-sort={isAsc ? 'ascending' : isDesc ? 'descending' : 'none'}
      {...props}
    >
      <button
        type="button"
        onClick={cycle}
        className={cn(
          'flex w-full cursor-pointer items-center gap-1',
          align === 'end' && 'justify-end',
          align === 'center' && 'justify-center',
        )}
      >
        <span className={cn('truncate', sorted && 'font-bold')}>{title}</span>
        <span className="flex shrink-0 flex-col items-center leading-none">
          {(!sorted || isAsc) && (
            <ChevronUp
              className={cn(
                'shrink-0',
                isAsc
                  ? 'text-primary size-3.5 stroke-[3]'
                  : 'text-muted-foreground/40 group-hover/th:text-foreground size-3 stroke-[2.5]',
              )}
            />
          )}
          {(!sorted || isDesc) && (
            <ChevronDown
              className={cn(
                'shrink-0',
                isDesc
                  ? 'text-primary size-3.5 stroke-[3]'
                  : 'text-muted-foreground/40 group-hover/th:text-foreground size-3 stroke-[2.5]',
                !sorted && '-mt-0.5',
              )}
            />
          )}
        </span>
      </button>
    </TableHead>
  );
}

export {
  SortableHead,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableShell,
};
