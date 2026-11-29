'use client';

import * as React from 'react';
import { useDebounced } from '@/lib/hooks';
import { useQuery } from '@tanstack/react-query';
import { Truck } from 'lucide-react';
import { api, qs } from '@/lib/api';
import { kindInfo } from '@/lib/labels';
import { DataState, Num, PageHeader, StatCard } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/misc';
import { DeliveriesDialog } from '@/components/card-dialogs/deliveries-dialog';
import { DataGrid } from '@/components/ui/data-grid';
import { deliveriesGridColumns, type DeliveryCardRow } from '@/features/deliveries/grid-columns';

function fmtDate(s: string) {
  const d = new Date(s);
  return Number.isNaN(d.getTime())
    ? '—'
    : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

/** قائمة البطاقات لإدارة تسليماتها — مدخل شاشة «وصل تسليم» في الأصل */
export default function DeliveriesIndexPage() {
  const [q, setQ] = React.useState('');
  const [openOnly, setOpenOnly] = React.useState(true);
  const [cardId, setCardId] = React.useState<string | null>(null);
  const debounced = useDebounced(q, 300);

  const { data, isLoading, error } = useQuery({
    queryKey: ['delivery-cards', debounced, openOnly],
    queryFn: () =>
      api.get<DeliveryCardRow[]>(
        `/cards${qs({
          q: debounced || undefined,
          isReceived: openOnly ? 'false' : undefined,
          take: 300,
        })}`,
      ),
  });

  // عشرة سطور في الصفحة، والجدول يكبر بمقدار ما يُطلب لا أكثر
  const columns = React.useMemo(() => deliveriesGridColumns(), []);

  const totals = (data ?? []).reduce(
    (a, c) => ({
      amount: a.amount + c.amount,
      delivered: a.delivered + c.delivered,
      late: a.late + (c.isLate ? 1 : 0),
    }),
    { amount: 0, delivered: 0, late: 0 },
  );

  return (
    <>
      <PageHeader
        eyebrow="التسليم"
        title="وصولات التسليم"
        description="اختر بطاقة لتسجيل تسليماتها. الطرود والمحتوى الاضافي يُحسبان من محتوى الطرد."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="بطاقات معروضة" value={<Num value={data?.length ?? 0} />} />
        <StatCard label="مجموع الكميات" value={<Num value={totals.amount} />} />
        <StatCard label="المسلَّم" value={<Num value={totals.delivered} />} tone="primary" />
        <StatCard
          label="متأخرة"
          value={<Num value={totals.late} />}
          tone={totals.late > 0 ? 'destructive' : 'success'}
        />
      </div>


      <DataGrid
        rows={data}
        columns={columns}
        rowKey={(c) => c.id}
        loading={isLoading}
        error={error}
        emptyText="لا بطاقات مطابقة"
        unit="بطاقة"
        search={{
          placeholder: 'رقم البطاقة أو العمل أو الزبون…',
          value: q,
          onChange: setQ,
        }}
        toolbar={
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={openOnly} onCheckedChange={setOpenOnly} />
            غير المكتملة فقط
          </label>
        }
        actionsWidth="w-24"
        onRowClick={(c) => setCardId(c.id)}
        actions={(c) => (
          <Button variant="outline" size="sm" onClick={() => setCardId(c.id)}>
            <Truck className="size-3.5" />
            تسليم
          </Button>
        )}
      />

      {cardId && (
        <DeliveriesDialog open onOpenChange={(v) => !v && setCardId(null)} cardId={cardId} />
      )}
    </>
  );
}
