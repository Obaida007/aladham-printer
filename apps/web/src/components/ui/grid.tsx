'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * شبكة ٢٤ عموداً — منقولة من «السهل ويب» (components/ui/row.tsx و col.tsx).
 *
 * لماذا ٢٤ لا ١٢: الحقول في شاشات الإدخال ليست متساوية العرض. حقل «الغراماج»
 * يكفيه الثُمن، و«اسم العمل» يحتاج النصف. شبكة ١٢ تجبرك على تقريب كل حقل إلى
 * ربع أو ثلث؛ شبكة ٢٤ تعطي سُدساً وثُمناً وثلاثة أثمان بلا كسور.
 */
export type Gutter = number | [number, number];

function toGap(gutter?: Gutter): React.CSSProperties {
  if (gutter == null) return {};
  if (typeof gutter === 'number') return { gap: `${gutter}px` };
  const [column, row] = gutter;
  return { columnGap: `${column}px`, rowGap: `${row}px` };
}

export function Row({
  className,
  gutter = [16, 14],
  style,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { gutter?: Gutter }) {
  return (
    <div
      data-slot="row"
      style={{ ...toGap(gutter), ...style }}
      className={cn('grid grid-cols-24 items-start', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface ColProps extends React.HTMLAttributes<HTMLDivElement> {
  /** عدد الأعمدة من ٢٤ على كل المقاسات ما لم يُنقَض بمقاس أدقّ */
  span?: number;
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  hidden?: boolean;
}

// الأصناف مكتوبة كاملةً لا مركّبة بالنص: Tailwind يقرأ المصدر حرفياً،
// وأي صنف يُبنى بـ `col-span-${n}` لا يصل إلى ملف الأنماط.
const SPAN: Record<number, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
  4: 'col-span-4',
  5: 'col-span-5',
  6: 'col-span-6',
  7: 'col-span-7',
  8: 'col-span-8',
  9: 'col-span-9',
  10: 'col-span-10',
  11: 'col-span-11',
  12: 'col-span-12',
  13: 'col-span-13',
  14: 'col-span-14',
  15: 'col-span-15',
  16: 'col-span-16',
  17: 'col-span-17',
  18: 'col-span-18',
  19: 'col-span-19',
  20: 'col-span-20',
  21: 'col-span-21',
  22: 'col-span-22',
  23: 'col-span-23',
  24: 'col-span-24',
};

const SM: Record<number, string> = {
  4: 'sm:col-span-4',
  6: 'sm:col-span-6',
  8: 'sm:col-span-8',
  10: 'sm:col-span-10',
  12: 'sm:col-span-12',
  14: 'sm:col-span-14',
  16: 'sm:col-span-16',
  18: 'sm:col-span-18',
  24: 'sm:col-span-24',
};

const MD: Record<number, string> = {
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  5: 'md:col-span-5',
  6: 'md:col-span-6',
  7: 'md:col-span-7',
  8: 'md:col-span-8',
  9: 'md:col-span-9',
  10: 'md:col-span-10',
  12: 'md:col-span-12',
  14: 'md:col-span-14',
  15: 'md:col-span-15',
  16: 'md:col-span-16',
  18: 'md:col-span-18',
  20: 'md:col-span-20',
  24: 'md:col-span-24',
};

const LG: Record<number, string> = {
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
  5: 'lg:col-span-5',
  6: 'lg:col-span-6',
  7: 'lg:col-span-7',
  8: 'lg:col-span-8',
  9: 'lg:col-span-9',
  10: 'lg:col-span-10',
  12: 'lg:col-span-12',
  14: 'lg:col-span-14',
  16: 'lg:col-span-16',
  18: 'lg:col-span-18',
  20: 'lg:col-span-20',
  24: 'lg:col-span-24',
};

const XL: Record<number, string> = {
  3: 'xl:col-span-3',
  4: 'xl:col-span-4',
  5: 'xl:col-span-5',
  6: 'xl:col-span-6',
  8: 'xl:col-span-8',
  9: 'xl:col-span-9',
  10: 'xl:col-span-10',
  12: 'xl:col-span-12',
  16: 'xl:col-span-16',
  18: 'xl:col-span-18',
  24: 'xl:col-span-24',
};

export function Col({ className, children, span, xs, sm, md, lg, xl, hidden, ...props }: ColProps) {
  return (
    <div
      data-slot="col"
      className={cn(
        'min-w-0',
        hidden && 'hidden',
        SPAN[xs ?? span ?? 24],
        sm != null && SM[sm],
        md != null && MD[md],
        lg != null && LG[lg],
        xl != null && XL[xl],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
