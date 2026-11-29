import { cn } from '@/lib/utils';
import { kindInfo } from '@/lib/labels';
import { Num } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import type { DataGridColumn } from '@/components/ui/data-grid';
import { fmtDate, statusOf, type CardRow } from './types';

/**
 * أعمدة جدول البطاقات.
 *
 * كلّ عمود يصف نفسه كاملاً: عنوانه، وبأي قيمة يُفرز، وكيف يُرسم. الشاشة
 * لا تعرف عن الجدول شيئاً سوى هذه القائمة — فإضافة عمود أو حذفه سطرٌ هنا
 * لا تعديلٌ في ثلاثة مواضع من JSX (الرأس والخانة وعدد الأعمدة في صفّ الفراغ).
 */
export function cardsGridColumns(): Array<DataGridColumn<CardRow>> {
  return [
    {
      key: 'serialNumber',
      title: 'الرقم',
      numeric: true,
      value: (c) => c.serialNumber,
      className: 'p-1',
      render: (c) => {
        const status = statusOf(c);
        return (
          <span
            title={status.label}
            className={cn(
              ' flex h-7 min-w-11 items-center justify-center rounded-md px-2 font-bold',
              status.className,
            )}
          >
            {c.serialNumber}
          </span>
        );
      },
    },
    {
      key: 'kind',
      title: 'النوع',
      render: (c) => (
        <Badge variant="outline" className="text-2xs">
          {kindInfo(c.kind).short}
        </Badge>
      ),
    },
    {
      key: 'workName',
      title: 'العمل',
      value: (c) => c.workName,
      className: 'max-w-[220px] truncate font-medium',
      render: (c) => c.workName,
    },
    {
      key: 'customer',
      title: 'الزبون',
      value: (c) => c.customer.name,
      className: 'text-muted-foreground max-w-[160px] truncate text-xs',
      render: (c) => c.customer.name,
    },
    {
      key: 'size',
      title: 'القياس',
      numeric: true,
      className: 'text-xs whitespace-nowrap',
      render: (c) => `${c.formLength} × ${c.formWidth}`,
    },
    {
      key: 'amount',
      title: 'الكمية',
      numeric: true,
      value: (c) => c.amount,
      render: (c) => <Num value={c.amount} />,
    },
    {
      key: 'kabsat',
      title: 'الكبسات',
      numeric: true,
      value: (c) => c.kabsat,
      render: (c) => <Num value={c.kabsat} />,
    },
    {
      key: 'finishedDay',
      title: 'التسليم',
      numeric: true,
      value: (c) => c.finishedDay,
      className: 'text-xs whitespace-nowrap',
      render: (c) => fmtDate(c.finishedDay),
    },
    {
      key: 'progress',
      title: 'الإنجاز',
      value: (c) => c.deliveryStatus.progress,
      render: (c) => (
        <div className="flex items-center gap-2">
          <div className="bg-muted h-1.5 w-14 overflow-hidden rounded-full">
            <div
              className={
                c.deliveryStatus.progress >= 100 ? 'bg-success h-full' : 'bg-primary h-full'
              }
              style={{ width: `${Math.min(100, c.deliveryStatus.progress)}%` }}
            />
          </div>
          <span className="num text-muted-foreground text-2xs">
            {c.deliveryStatus.progress}%
          </span>
        </div>
      ),
    },
    {
      key: 'unitPrice',
      title: 'سعر القطعة',
      numeric: true,
      value: (c) => c.pricing?.unitPrice ?? null,
      // «غير مسعَّرة» تقول نفسها في خانة السعر: هناك يُبحث عنها
      render: (c) =>
        c.isPriced && c.pricing ? (
          <Num value={c.pricing.unitPrice} digits={2} />
        ) : (
          <Badge variant="soft-warning" className="text-2xs">
            غير مسعَّرة
          </Badge>
        ),
    },
  ];
}
