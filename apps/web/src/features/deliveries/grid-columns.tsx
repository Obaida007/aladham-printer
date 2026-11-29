import { kindInfo } from '@/lib/labels';
import { Num } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import type { DataGridColumn } from '@/components/ui/data-grid';
import { fmtDate } from '@/features/cards/types';

/** البطاقة في شاشة التسليم — ما يلزم لمتابعة الوصولات فقط */
export type DeliveryCardRow = {
  id: string;
  serialNumber: number;
  kind: string;
  workName: string;
  amount: number;
  finishedDay: string;
  isReceived: boolean;
  isLate: boolean;
  delivered: number;
  deliveryStatus: { remaining: number; progress: number; isExcess: boolean };
  customer: { name: string };
  _count: { deliveries: number };
};

/** أعمدة جدول وصولات التسليم */
export function deliveriesGridColumns(): Array<DataGridColumn<DeliveryCardRow>> {
  return [
    {
      key: 'serialNumber',
      title: 'الرقم',
      numeric: true,
      value: (c) => c.serialNumber,
      className: 'font-semibold',
      render: (c) => c.serialNumber,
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
      className: 'max-w-[200px] truncate',
      render: (c) => c.workName,
    },
    {
      key: 'customer',
      title: 'الزبون',
      value: (c) => c.customer.name,
      className: 'text-muted-foreground max-w-[140px] truncate text-xs',
      render: (c) => c.customer.name,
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
      key: 'amount',
      title: 'الكمية',
      numeric: true,
      value: (c) => c.amount,
      render: (c) => <Num value={c.amount} />,
    },
    {
      key: 'delivered',
      title: 'المسلَّم',
      numeric: true,
      value: (c) => c.delivered,
      render: (c) => <Num value={c.delivered} />,
    },
    {
      key: 'remaining',
      title: 'المتبقي',
      numeric: true,
      value: (c) => c.deliveryStatus.remaining,
      // سالب المتبقي زيادةٌ في التسليم لا نقصاً، فيُقال صراحةً
      render: (c) => (
        <span className={c.deliveryStatus.isExcess ? 'text-warning' : undefined}>
          <Num value={Math.abs(c.deliveryStatus.remaining)} />
          {c.deliveryStatus.isExcess ? ' زيادة' : ''}
        </span>
      ),
    },
    {
      key: 'receipts',
      title: 'وصولات',
      numeric: true,
      value: (c) => c._count.deliveries,
      className: 'text-xs',
      render: (c) => c._count.deliveries,
    },
    {
      key: 'status',
      title: 'الحالة',
      value: (c) => c.deliveryStatus.progress,
      render: (c) =>
        c.isReceived ? (
          <Badge variant="soft-success">مكتملة</Badge>
        ) : c.isLate ? (
          <Badge variant="soft-destructive">متأخرة</Badge>
        ) : (
          <Badge variant="soft-primary">{c.deliveryStatus.progress}%</Badge>
        ),
    },
  ];
}
