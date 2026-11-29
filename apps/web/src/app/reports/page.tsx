'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '@/lib/api';
import { CARD_KINDS } from '@/lib/labels';
import { DataState, Num, PageHeader } from '@/components/shared';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataGrid } from '@/components/ui/data-grid';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TableCell, TableRow } from '@/components/ui/table';
import {
  customersGridColumns,
  movesGridColumns,
  stockGridColumns,
} from '@/features/reports/grid-columns';
import { MOVE_REASONS, type CustomerRow, type MonthRow, type MoveRow, type StockRow } from '@/features/reports/types';

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        eyebrow="التقارير"
        title="تقارير المطبعة"
        description="المخزون مجمَّعاً، حركة الألواح، البطاقات شهرياً، وملخّص الزبائن."
      />
      <Tabs defaultValue="monthly">
        <TabsList>
          <TabsTrigger value="monthly">شهرياً</TabsTrigger>
          <TabsTrigger value="stock">المخزون</TabsTrigger>
          <TabsTrigger value="moves">حركة المخزون</TabsTrigger>
          <TabsTrigger value="customers">الزبائن</TabsTrigger>
        </TabsList>
        <TabsContent value="monthly">
          <MonthlyTab />
        </TabsContent>
        <TabsContent value="stock">
          <StockTab />
        </TabsContent>
        <TabsContent value="moves">
          <MovesTab />
        </TabsContent>
        <TabsContent value="customers">
          <CustomersTab />
        </TabsContent>
      </Tabs>
    </>
  );
}

function MonthlyTab() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['monthly'],
    queryFn: () => api.get<MonthRow[]>('/reports/monthly?months=12'),
  });

  const chart = React.useMemo(() => {
    const byMonth = new Map<string, Record<string, number | string>>();
    for (const r of data ?? []) {
      const row = byMonth.get(r.month) ?? { month: r.month };
      row[r.kind] = ((row[r.kind] as number) ?? 0) + r.count;
      byMonth.set(r.month, row);
    }
    return [...byMonth.values()].sort((a, b) => String(a.month).localeCompare(String(b.month)));
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">البطاقات في آخر 12 شهراً</CardTitle>
        <CardDescription>بحسب تاريخ استلام الطلب</CardDescription>
      </CardHeader>
      <CardContent>
        <DataState
          loading={isLoading}
          error={error}
          empty={chart.length === 0}
          emptyText="لا بطاقات بعد"
          rows={4}
        >
          {/* الرسم البياني وحده لاتيني: محوره الزمني يمضي من اليسار كعادته */}
          <div className="ltr h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                <YAxis
                  tick={{ fontSize: 11 }}
                  stroke="var(--muted-foreground)"
                  allowDecimals={false}
                />
                <RTooltip
                  contentStyle={{
                    background: 'var(--popover)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    fontSize: 12,
                    direction: 'rtl',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, direction: 'rtl' }} />
                {CARD_KINDS.map((k, i) => (
                  <Bar
                    key={k.value}
                    dataKey={k.value}
                    name={k.label}
                    stackId="a"
                    fill={`var(--chart-${i + 1})`}
                    radius={i === CARD_KINDS.length - 1 ? [4, 4, 0, 0] : undefined}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DataState>
      </CardContent>
    </Card>
  );
}

function StockTab() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['report-stock'],
    queryFn: () => api.get<StockRow[]>('/reports/stock'),
  });

  const columns = React.useMemo(stockGridColumns, []);

  return (
    <DataGrid
      rows={data}
      columns={columns}
      rowKey={(r) => `${r.className}-${r.gramage}`}
      loading={isLoading}
      error={error}
      emptyText="المخزون فارغ"
      unit="سطر"
      search={{
        placeholder: 'الصنف أو الغراماج…',
        fields: (r) => ({ label: r.className, codes: [r.gramage] }),
      }}
      // المجاميع تُحسب على الصفوف كلها لا على الصفحة المعروضة
      renderFooter={(rows) => {
        const totals = rows.reduce(
          (a, r) => ({ sheets: a.sheets + r.sheets, weight: a.weight + r.weightKg }),
          { sheets: 0, weight: 0 },
        );
        return (
          <TableRow>
            <TableCell colSpan={3} className="text-xs font-medium">
              المجموع
            </TableCell>
            <TableCell className="num font-semibold">
              <Num value={totals.sheets} />
            </TableCell>
            <TableCell className="num font-semibold">
              <Num value={totals.weight} digits={1} />
            </TableCell>
          </TableRow>
        );
      }}
    />
  );
}

function MovesTab() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['moves'],
    queryFn: () => api.get<MoveRow[]>('/reports/moves?take=300'),
  });

  const columns = React.useMemo(movesGridColumns, []);

  return (
    <DataGrid
      rows={data}
      columns={columns}
      rowKey={(m) => m.id}
      loading={isLoading}
      error={error}
      emptyText="لا حركات"
      unit="حركة"
      search={{
        placeholder: 'اللوح أو البطاقة أو السبب…',
        fields: (m) => ({
          label: `${m.sheet.class.name} ${MOVE_REASONS[m.reason]?.label ?? m.reason} ${m.note}`,
          codes: [m.sheet.code, m.sheet.gramage, m.card?.serialNumber],
        }),
      }}
    />
  );
}

function CustomersTab() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['report-customers'],
    queryFn: () => api.get<CustomerRow[]>('/reports/customers'),
  });

  const columns = React.useMemo(customersGridColumns, []);
  // الأغلى أولاً ما لم يَفرز المستخدم بعمود آخر
  const rows = React.useMemo(
    () => (data ?? []).slice().sort((a, b) => b.value - a.value),
    [data],
  );

  return (
    <DataGrid
      rows={data ? rows : undefined}
      columns={columns}
      rowKey={(c) => String(c.id)}
      loading={isLoading}
      error={error}
      emptyText="لا زبائن"
      unit="زبون"
      search={{
        placeholder: 'اسم الزبون أو رقمه…',
        fields: (c) => ({ label: c.name, codes: [c.code, c.phone] }),
      }}
    />
  );
}
