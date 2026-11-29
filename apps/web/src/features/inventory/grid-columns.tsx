import { Leaf } from 'lucide-react';
import { Num } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import type { DataGridColumn } from '@/components/ui/data-grid';
import type { Sheet } from './types';

/** أعمدة جدول مخزون الكرتون */
export function inventoryGridColumns(): Array<DataGridColumn<Sheet>> {
  return [
    {
      key: 'displayOrder',
      title: 'الترتيب',
      numeric: true,
      value: (s) => s.displayOrder,
      className: 'text-xs',
      render: (s) => s.displayOrder || '—',
    },
    {
      key: 'class',
      title: 'الصنف',
      value: (s) => s.class.name,
      className: 'max-w-[120px] truncate text-xs',
      // الورقة الخضراء: لوح لم يُستعمل في أي بطاقة — الأصل كان يلوّنه أخضر
      render: (s) => (
        <span className="flex items-center gap-1">
          {s.class.name}
          {s.neverUsed && <Leaf className="text-success size-3" />}
        </span>
      ),
    },
    {
      key: 'code',
      title: 'الرقم',
      numeric: true,
      value: (s) => s.code,
      className: 'text-xs',
      render: (s) => s.code ?? '—',
    },
    {
      key: 'gramage',
      title: 'غرام',
      numeric: true,
      value: (s) => s.gramage,
      render: (s) => s.gramage,
    },
    {
      key: 'size',
      title: 'القياس',
      numeric: true,
      className: 'whitespace-nowrap',
      render: (s) => `${s.length} × ${s.width}`,
    },
    {
      key: 'quantity',
      title: 'العدد',
      numeric: true,
      value: (s) => s.quantity,
      className: 'font-medium',
      // ما نزل عن ٢ مستبعَد من جدول اختيار اللوح، فيُعلَّم
      render: (s) =>
        s.quantity < 2 ? (
          <Badge variant="soft-warning">{s.quantity}</Badge>
        ) : (
          <Num value={s.quantity} />
        ),
    },
    {
      key: 'originalQty',
      title: 'الأصلي',
      numeric: true,
      className: 'text-muted-foreground text-xs',
      render: (s) => <Num value={s.originalQty} />,
    },
    {
      key: 'stockWeightKg',
      title: 'الوزن',
      numeric: true,
      value: (s) => s.stockWeightKg,
      className: 'text-xs',
      render: (s) => <Num value={s.stockWeightKg} digits={1} />,
    },
    {
      key: 'price',
      title: 'السعر',
      numeric: true,
      value: (s) => s.price,
      className: 'text-xs',
      render: (s) => (
        <>
          <Num value={s.price} digits={2} />
          <span className="text-muted-foreground ms-1 text-2xs">
            {s.priceByWeight ? 'كغ' : 'لوح'}
          </span>
        </>
      ),
    },
    {
      key: 'trader',
      title: 'التاجر',
      value: (s) => s.trader.name,
      className: 'text-muted-foreground max-w-[110px] truncate text-xs',
      render: (s) => s.trader.name,
    },
    {
      key: 'stock',
      title: 'المستودع',
      className: 'text-muted-foreground max-w-[100px] truncate text-xs',
      render: (s) => s.stock.name,
    },
    {
      key: 'cards',
      title: 'بطاقات',
      numeric: true,
      className: 'text-xs',
      render: (s) => s._count.cardSheets,
    },
  ];
}
