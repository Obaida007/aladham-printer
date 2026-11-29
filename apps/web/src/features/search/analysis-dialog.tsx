'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataState, Field, Num, StatCard } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Col, FormSection } from '@/components/ui/form';
import {
  Dialog,
  DialogBar,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableShell,
} from '@/components/ui/table';

export type Analysis = {
  card: {
    id: string;
    serialNumber: number;
    workName: string;
    amount: number;
    kabsat: number;
    customer: { name: string };
  };
  lines: Array<{
    sheetId: string;
    code: string | null;
    quantity: number;
    weightKg: number;
    tafsel: number;
    wastePercent: number;
    byWeight: boolean;
    purchaseCost: number;
    saleValue: number;
    margin: number;
  }>;
  totals: {
    paperCost: number;
    paperSale: number;
    paperMargin: number;
    running: number;
    prepress: number;
    total: number;
    paperCostPerUnit: number;
    unitPrice: number;
    operatingMargin: number;
  };
};

/**
 * تحليل تكلفة البطاقة في نافذة.
 *
 * كان يشغل نصف شاشة البحث دائماً: فارغاً بانتظار اختيار، ثم ضيّقاً لا
 * يتّسع لجدول الأسطر التسعة الأعمدة. وفي نافذة يأخذ عرض الشاشة حين
 * يُطلَب، ويختفي حين لا يُطلب، فتبقى نتائج البحث كاملةً أمام العين.
 */
export function AnalysisDialog({
  open,
  onOpenChange,
  cardId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  cardId: string;
}) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['analysis', cardId],
    queryFn: () => api.get<Analysis>(`/cards/${cardId}/pricing/analysis`),
    enabled: open,
    retry: false,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="full" flush>
        <DialogBar>
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate">
              تحليل التكلفة {data ? `· ${data.card.workName}` : ''}
            </DialogTitle>
            <DialogDescription className="mt-0.5 truncate text-xs">
              {data
                ? `${data.card.customer.name} · الكمية ${data.card.amount.toLocaleString('en-US')} · ${data.card.kabsat.toLocaleString('en-US')} كبسة`
                : 'جارٍ التحميل…'}
            </DialogDescription>
          </div>
          {data && (
            <div className="border-primary/30 bg-primary/8 shrink-0 rounded-lg border px-3 py-1.5 text-center">
              <div className="text-muted-foreground text-2xs leading-none">الرقم التسلسلي</div>
              <div className="num text-primary mt-1 text-lg leading-none font-bold">
                {data.card.serialNumber}
              </div>
            </div>
          )}
        </DialogBar>

        <DialogBody>
          <DataState loading={isLoading} error={error} rows={5}>
            {data && (
              <div className="space-y-6">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    label="سعر القطعة"
                    value={<Num value={data.totals.unitPrice} digits={2} />}
                    hint="التشغيل ÷ الكمية"
                    tone="primary"
                  />
                  <StatCard
                    label="تكلفة الورق لكل قطعة"
                    value={<Num value={data.totals.paperCostPerUnit} digits={3} />}
                    hint="سعر الشراء الفعلي ÷ الكمية"
                    tone="kraft"
                  />
                  <StatCard
                    label="هامش التشغيل"
                    value={<Num value={data.totals.operatingMargin} digits={2} />}
                    hint="التشغيل − تكلفة الورق"
                    tone={data.totals.operatingMargin >= 0 ? 'success' : 'destructive'}
                  />
                  <StatCard
                    label="المجموع الكلي"
                    value={<Num value={data.totals.total} digits={2} />}
                    hint="تشغيل + تحضير"
                  />
                </div>

                <FormSection title="الورق" description="سعر الشراء الفعلي مقابل سعر البيع المُدخَل">
                  <Col xs={12} md={8}>
                    <Field label="تكلفة الورق">
                      <Num value={data.totals.paperCost} digits={2} />
                    </Field>
                  </Col>
                  <Col xs={12} md={8}>
                    <Field label="قيمة بيع الورق">
                      <Num value={data.totals.paperSale} digits={2} />
                    </Field>
                  </Col>
                  <Col xs={12} md={8}>
                    <Field label="ربح الورق">
                      <span
                        className={
                          data.totals.paperMargin >= 0 ? 'text-success' : 'text-destructive'
                        }
                      >
                        <Num value={data.totals.paperMargin} digits={2} />
                      </span>
                    </Field>
                  </Col>

                  <Col span={24}>
                    <TableShell minRows={3}>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="num">الرقم</TableHead>
                            <TableHead className="num">العدد</TableHead>
                            <TableHead className="num">الوزن</TableHead>
                            <TableHead className="num">التفصيل</TableHead>
                            <TableHead className="num">% الهدر</TableHead>
                            <TableHead>النوع</TableHead>
                            <TableHead className="num">الشراء</TableHead>
                            <TableHead className="num">البيع</TableHead>
                            <TableHead className="num">الربح</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {data.lines.map((l) => (
                            <TableRow key={l.sheetId}>
                              <TableCell className="num text-xs">{l.code ?? '—'}</TableCell>
                              <TableCell className="num">
                                <Num value={l.quantity} />
                              </TableCell>
                              <TableCell className="num text-xs">
                                <Num value={l.weightKg} digits={2} />
                              </TableCell>
                              <TableCell className="num font-semibold">{l.tafsel}</TableCell>
                              <TableCell className="num">
                                <Badge
                                  variant={
                                    l.wastePercent <= 10
                                      ? 'soft-success'
                                      : l.wastePercent <= 20
                                        ? 'soft-warning'
                                        : 'soft-destructive'
                                  }
                                >
                                  {l.wastePercent}%
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-2xs">
                                  {l.byWeight ? 'بالوزن' : 'باللوح'}
                                </Badge>
                              </TableCell>
                              <TableCell className="num text-xs">
                                <Num value={l.purchaseCost} digits={2} />
                              </TableCell>
                              <TableCell className="num text-xs">
                                <Num value={l.saleValue} digits={2} />
                              </TableCell>
                              <TableCell className="num">
                                <span
                                  className={l.margin >= 0 ? 'text-success' : 'text-destructive'}
                                >
                                  <Num value={l.margin} digits={2} />
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                        <TableFooter>
                          <TableRow>
                            <TableCell colSpan={6} className="text-xs font-medium">
                              المجموع
                            </TableCell>
                            <TableCell className="num font-semibold">
                              <Num value={data.totals.paperCost} digits={2} />
                            </TableCell>
                            <TableCell className="num font-semibold">
                              <Num value={data.totals.paperSale} digits={2} />
                            </TableCell>
                            <TableCell className="num font-semibold">
                              <Num value={data.totals.paperMargin} digits={2} />
                            </TableCell>
                          </TableRow>
                        </TableFooter>
                      </Table>
                    </TableShell>
                  </Col>
                </FormSection>
              </div>
            )}
          </DataState>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
