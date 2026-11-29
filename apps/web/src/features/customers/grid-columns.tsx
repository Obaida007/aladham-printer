import Link from 'next/link';
import { Num } from '@/components/shared';
import type { DataGridColumn } from '@/components/ui/data-grid';

/** الزبون — tb_customer */
export type Customer = {
  id: number;
  name: string;
  code: string | null;
  phone: string | null;
  mobile: string | null;
  fax: string | null;
  email: string | null;
  _count: { works: number; cards: number };
};

/** أعمدة جدول الزبائن */
export function customersGridColumns(): Array<DataGridColumn<Customer>> {
  return [
    {
      key: 'name',
      title: 'الاسم',
      value: (c) => c.name,
      className: 'font-medium',
      render: (c) => c.name,
    },
    {
      key: 'code',
      title: 'الرقم',
      numeric: true,
      value: (c) => c.code,
      className: 'text-xs',
      render: (c) => c.code ?? '—',
    },
    {
      key: 'phone',
      title: 'الهاتف',
      numeric: true,
      value: (c) => c.phone,
      className: 'text-xs ltr',
      render: (c) => c.phone ?? '—',
    },
    {
      key: 'mobile',
      title: 'الجوال',
      numeric: true,
      value: (c) => c.mobile,
      className: 'text-xs ltr',
      render: (c) => c.mobile ?? '—',
    },
    {
      key: 'email',
      title: 'البريد',
      value: (c) => c.email,
      className: 'text-muted-foreground max-w-[180px] truncate text-xs ltr',
      render: (c) => c.email ?? '—',
    },
    {
      key: 'works',
      title: 'الأعمال',
      numeric: true,
      value: (c) => c._count.works,
      // الرقم رابط إلى أعمال الزبون — نقر الرابط لا يفتح الصفّ
      render: (c) => (
        <Link
          href={`/works?customerId=${c.id}`}
          onClick={(e) => e.stopPropagation()}
          className="hover:text-primary"
        >
          <Num value={c._count.works} />
        </Link>
      ),
    },
    {
      key: 'cards',
      title: 'البطاقات',
      numeric: true,
      value: (c) => c._count.cards,
      render: (c) => (
        <Link
          href={`/cards?customerId=${c.id}`}
          onClick={(e) => e.stopPropagation()}
          className="hover:text-primary"
        >
          <Num value={c._count.cards} />
        </Link>
      ),
    },
  ];
}
