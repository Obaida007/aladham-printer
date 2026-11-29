'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  Clock,
  Layers,
  Plus,
  Scale,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import { CARD_KINDS, kindInfo } from '@/lib/labels';
import { PageHeader, StatCard, DataState, Num } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type Dashboard = {
  cardsByKind: Array<{ kind: string; count: number; amount: number }>;
  counters: {
    unpriced: number;
    late: number;
    openCards: number;
    sheetCount: number;
    lowStock: number;
    neverUsed: number;
    customers: number;
    works: number;
    stockSheets: number;
    stockWeightKg: number;
    stockValue: number;
  };
  recentCards: Array<{
    id: string;
    serialNumber: number;
    kind: string;
    workName: string;
    amount: number;
    kabsat: number;
    isPriced: boolean;
    isReceived: boolean;
    finishedDay: string;
    customer: { name: string };
  }>;
};

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get<Dashboard>('/reports/dashboard'),
  });

  return (
    <>
      <PageHeader
        eyebrow="لوحة المؤشرات"
        title="نظرة عامة على المطبعة"
        description="البطاقات المفتوحة، المخزون، وما يحتاج انتباهاً اليوم."
      >
        <Button asChild>
          <Link href="/cards?new=ORDER">
            <Plus className="size-4" />
            بطاقة عمل جديدة
          </Link>
        </Button>
      </PageHeader>

      <DataState loading={isLoading} error={error} rows={4}>
        {data && (
          <div className="space-y-6">
            {/* مؤشرات تحتاج انتباهاً */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="بطاقات مفتوحة"
                value={<Num value={data.counters.openCards} />}
                hint="لم يكتمل تسليمها"
                icon={ClipboardList}
                tone="primary"
              />
              <StatCard
                label="بطاقات غير مسعَّرة"
                value={<Num value={data.counters.unpriced} />}
                hint="تحتاج تسعيرة"
                icon={CircleDollarSign}
                tone={data.counters.unpriced > 0 ? 'warning' : 'success'}
              />
              <StatCard
                label="بطاقات متأخرة"
                value={<Num value={data.counters.late} />}
                hint="مضى تاريخ التسليم"
                icon={Clock}
                tone={data.counters.late > 0 ? 'destructive' : 'success'}
              />
              <StatCard
                label="ألواح على وشك النفاد"
                value={<Num value={data.counters.lowStock} />}
                hint="العدد أقل من 2 — مستبعدة من الاختيار"
                icon={AlertTriangle}
                tone={data.counters.lowStock > 0 ? 'warning' : 'success'}
              />
            </div>

            {/* المخزون */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="ألواح في المخزن"
                value={<Num value={data.counters.stockSheets} />}
                unit="لوح"
                hint={`${data.counters.sheetCount} سطر مخزون`}
                icon={Boxes}
                tone="kraft"
              />
              <StatCard
                label="وزن المخزون"
                value={<Num value={data.counters.stockWeightKg} digits={1} />}
                unit="كغ"
                hint="الطول × العرض × الغراماج × العدد ÷ 10,000,000"
                icon={Scale}
              />
              <StatCard
                label="قيمة المخزون"
                value={<Num value={data.counters.stockValue} />}
                hint="بسعر الشراء المسجَّل"
                icon={CircleDollarSign}
              />
              <StatCard
                label="الزبائن والأعمال"
                value={
                  <>
                    <Num value={data.counters.customers} />
                    <span className="text-muted-foreground mx-1 text-base">/</span>
                    <Num value={data.counters.works} />
                  </>
                }
                hint="زبون · عمل مسجَّل"
                icon={Users}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
              {/* البطاقات بحسب النوع */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">البطاقات بحسب النوع</CardTitle>
                  <CardDescription>
                    لكل نوع معادلة كبسات وسماحية هدر تحضير خاصة به
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {CARD_KINDS.map((k) => {
                    const row = data.cardsByKind.find((c) => c.kind === k.value);
                    return (
                      <Link
                        key={k.value}
                        href={`/cards?kind=${k.value}`}
                        className="hover:bg-muted/60 flex items-center gap-3 rounded-lg border p-3 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{k.label}</span>
                            <Badge variant="outline" className="font-mono text-2xs">
                              +{k.allowance}
                            </Badge>
                          </div>
                          <div className="text-muted-foreground mt-0.5 truncate font-mono text-2xs ltr">
                            {k.formula}
                          </div>
                        </div>
                        <div className="shrink-0 text-end">
                          <div className="num text-lg font-semibold">
                            <Num value={row?.count ?? 0} />
                          </div>
                          <div className="text-muted-foreground text-2xs">
                            <Num value={row?.amount ?? 0} /> قطعة
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </CardContent>
              </Card>

              {/* آخر البطاقات */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">آخر البطاقات</CardTitle>
                  <CardDescription>مرتَّبة بالرقم التسلسلي تنازلياً</CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  <DataState empty={data.recentCards.length === 0} emptyText="لا توجد بطاقات بعد">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="num">الرقم</TableHead>
                          <TableHead>العمل</TableHead>
                          <TableHead>الزبون</TableHead>
                          <TableHead className="num">الكمية</TableHead>
                          <TableHead>الحالة</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.recentCards.map((c) => (
                          <TableRow key={c.id} className="row-link">
                            <TableCell className="num font-medium">
                              <Link href={`/cards?card=${c.id}`} className="hover:text-primary">
                                {c.serialNumber}
                              </Link>
                            </TableCell>
                            <TableCell className="max-w-[200px]">
                              <Link href={`/cards?card=${c.id}`} className="block truncate">
                                {c.workName}
                              </Link>
                              <div className="text-muted-foreground text-2xs">
                                {kindInfo(c.kind).short}
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground max-w-[140px] truncate text-xs">
                              {c.customer.name}
                            </TableCell>
                            <TableCell className="num">
                              <Num value={c.amount} />
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {c.isReceived ? (
                                  <Badge variant="soft-success">مُسلَّمة</Badge>
                                ) : (
                                  <Badge variant="soft-primary">مفتوحة</Badge>
                                )}
                                {!c.isPriced && (
                                  <Badge variant="soft-warning">غير مسعَّرة</Badge>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </DataState>
                </CardContent>
              </Card>
            </div>

            {/* روابط سريعة */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { href: '/cards?view=unpriced', label: 'البطاقات غير المسعَّرة', icon: CircleDollarSign },
                { href: '/cards?view=late', label: 'البطاقات المتأخرة', icon: Clock },
                { href: '/calculator', label: 'حاسبة التفصيل', icon: Layers },
                { href: '/inventory?inStock=true', label: 'الكرتون المتوفر', icon: Boxes },
              ].map((l) => (
                <Button key={l.href} asChild variant="outline" className="h-auto justify-start py-3">
                  <Link href={l.href}>
                    <l.icon className="size-4 opacity-70" />
                    {l.label}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        )}
      </DataState>
    </>
  );
}
