'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, History, Info, Save } from 'lucide-react';
import {
  calcPrice,
  COLOR_MIN_KABSAT,
  faceLabel,
  parseColorCount,
  type FaceValue,
} from '@printer/domain';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { PRICE_FIELDS } from '@/lib/labels';
import { DataState, Field, Num, Spinner, StatCard } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { NumberInput } from '@/components/ui/number-input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/misc';
import {
  Dialog,
  DialogBar,
  DialogBarFooter,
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
} from '@/components/ui/table';

type PricingPayload = {
  card: {
    id: string;
    serialNumber: number;
    kind: string;
    workName: string;
    amount: number;
    kabsat: number;
    color1: string;
    color2: string;
    color3: string;
    uv: number;
    mat: number;
    lam: number;
    isPriced: boolean;
    customer: { id: number; name: string };
  };
  pricing: Record<string, number> | null;
  lines: Array<{
    id: string;
    sheetId: string;
    code: string | null;
    gramage: number;
    width: number;
    length: number;
    quantity: number;
    salePrice: number;
    priceByWeight: boolean;
    purchasePrice: number;
    weightKg: number;
  }>;
};

type Prices = Record<string, number>;

const ALL_FIELDS = [...PRICE_FIELDS.running, ...PRICE_FIELDS.prepress];

/** نافذة التسعير — نفس شاشة التسعير السابقة بلا مغادرة البطاقة */
export function PricingDialog({
  open,
  onOpenChange,
  cardId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  cardId: string;
}) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['pricing', cardId],
    queryFn: () => api.get<PricingPayload>(`/cards/${cardId}/pricing`),
    enabled: open,
  });

  const [footerSlot, setFooterSlot] = React.useState<HTMLDivElement | null>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="full"
        flush
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogBar>
          <div className="min-w-0">
            <DialogTitle>
              تسعير {data ? `· بطاقة ${data.card.serialNumber}` : ''}
            </DialogTitle>
            <DialogDescription className="mt-0.5 truncate text-xs">
              {data
                ? `${data.card.workName} · ${data.card.customer.name} · الكمية ${data.card.amount.toLocaleString('en-US')} · ${data.card.kabsat.toLocaleString('en-US')} كبسة`
                : 'جارٍ التحميل…'}
            </DialogDescription>
          </div>
        </DialogBar>

        <DialogBody>
          <DataState loading={isLoading} error={error} rows={6}>
            {data && (
              <PricingForm
                key={data.card.id}
                cardId={cardId}
                data={data}
                footerSlot={footerSlot}
                onClose={() => onOpenChange(false)}
              />
            )}
          </DataState>
        </DialogBody>

        <DialogBarFooter ref={setFooterSlot} />
      </DialogContent>
    </Dialog>
  );
}

function PricingForm({
  cardId,
  data,
  onClose,
  footerSlot,
}: {
  cardId: string;
  data: PricingPayload;
  onClose: () => void;
  footerSlot: HTMLElement | null;
}) {
  const qc = useQueryClient();

  const [prices, setPrices] = React.useState<Prices>(() => {
    const p: Prices = {};
    for (const f of ALL_FIELDS) p[f.key] = data.pricing?.[f.key] ?? 0;
    return p;
  });
  const [salePrices, setSalePrices] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(data.lines.map((l) => [l.id, l.salePrice])),
  );

  // الحساب يجري في المتصفّح بنفس محرّك الخدمة، فيتحدّث مع كل ضغطة مفتاح
  const result = React.useMemo(
    () =>
      calcPrice({
        kabsat: data.card.kabsat,
        requiredAmount: data.card.amount,
        color1: data.card.color1,
        color2: data.card.color2,
        color3: data.card.color3,
        colorPrice1: prices.colorPrice1,
        colorPrice2: prices.colorPrice2,
        colorPrice3: prices.colorPrice3,
        uv: data.card.uv as FaceValue,
        uvPrice: prices.uvPrice,
        mat: data.card.mat as FaceValue,
        matPrice: prices.matPrice,
        lam: data.card.lam as FaceValue,
        lamPrice: prices.lamPrice,
        notePrice: prices.notePrice,
        harari: prices.harari,
        bals: prices.bals,
        kharez: prices.kharez,
        tagmea: prices.tagmea,
        tarkem: prices.tarkem,
        lask: prices.lask,
        sormPrice: prices.sormPrice,
        sormNum: prices.sormNum,
        gtoPrice: prices.gtoPrice,
        gtoNum: prices.gtoNum,
        kleshi: prices.kleshi,
        kalep: prices.kalep,
        lines: data.lines.map((l) => ({
          salePrice: salePrices[l.id] ?? 0,
          sheets: l.quantity,
          weight: l.weightKg,
          byWeight: l.priceByWeight,
        })),
      }),
    [data, prices, salePrices],
  );

  const save = useMutation({
    mutationFn: () =>
      api.put(`/cards/${cardId}/pricing`, {
        ...prices,
        lines: Object.entries(salePrices).map(([lineId, salePrice]) => ({
          id: lineId,
          salePrice,
        })),
      }),
    onSuccess: () => {
      toast.success('تمت العملية بنجاح');
      qc.invalidateQueries({ queryKey: ['pricing', cardId] });
      qc.invalidateQueries({ queryKey: ['card', cardId] });
      qc.invalidateQueries({ queryKey: ['cards'] });
      onClose();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحفظ'),
  });

  const loadLast = useMutation({
    mutationFn: () =>
      api.get<{ sourceCard: { serialNumber: number }; prices: Record<string, number> }>(
        `/cards/${cardId}/pricing/last`,
      ),
    onSuccess: (res) => {
      setPrices((p) => {
        const next = { ...p };
        for (const f of ALL_FIELDS) {
          if (res.prices[f.key] != null) next[f.key] = Number(res.prices[f.key]);
        }
        return next;
      });
      toast.success(`تمّت تعبئة أسعار البطاقة ${res.sourceCard.serialNumber}`);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'لا توجد تسعيرة سابقة'),
  });

  const setPrice = (key: string, value: string) =>
    setPrices((p) => ({ ...p, [key]: Number(value) || 0 }));

  const paperTotals = React.useMemo(() => {
    let cost = 0;
    let sale = 0;
    for (const l of data.lines) {
      const base = l.priceByWeight ? l.weightKg : l.quantity;
      cost += l.purchasePrice * base;
      sale += (salePrices[l.id] ?? 0) * base;
    }
    return { cost, sale };
  }, [data, salePrices]);

  return (
    <>
      {/* المجاميع */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="أ — تكلفة التشغيل"
          value={<Num value={result.running} digits={2} />}
          hint="تتكرر مع كل إعادة طلب"
          tone="primary"
        />
        <StatCard
          label="ب — التحضير الطباعي"
          value={<Num value={result.prepress} digits={2} />}
          hint="كليشيه وقالب وسورم وجيتو — لمرة واحدة"
          tone="kraft"
        />
        <StatCard
          label="المجموع الكلي"
          value={<Num value={result.total} digits={2} />}
          hint="التشغيل + التحضير"
        />
        <StatCard
          label="سعر القطعة"
          value={<Num value={result.unitPrice} digits={2} />}
          hint="التشغيل ÷ الكمية — التحضير مستثنى"
          tone="success"
        />
      </div>

      {/* تحذيرات */}
      {result.warnings.length > 0 && (
        <div className="border-warning/40 bg-warning/10 mb-5 rounded-lg border p-4">
          <div className="text-warning flex items-center gap-2 text-sm font-medium">
            <AlertTriangle className="size-4" />
            تنبيهات التسعير
          </div>
          <ul className="text-muted-foreground mt-2 list-inside list-disc space-y-1 text-xs">
            {result.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          {/* بنود التشغيل */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">أ — بنود التشغيل</CardTitle>
              <CardDescription>
                الألوان تُحاسب على {COLOR_MIN_KABSAT.toLocaleString('en-US')} كبسة كحدٍّ أدنى، وقد
                طُبّق هنا على {result.colorKabsat.toLocaleString('en-US')} كبسة.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {PRICE_FIELDS.running.map((f) => {
                  const line = result.breakdown.find((b) => b.key === f.key);
                  const colorIdx = ['colorPrice1', 'colorPrice2', 'colorPrice3'].indexOf(f.key);
                  const colorText =
                    colorIdx === 0
                      ? data.card.color1
                      : colorIdx === 1
                        ? data.card.color2
                        : colorIdx === 2
                          ? data.card.color3
                          : null;
                  const count = colorText ? parseColorCount(colorText) : null;
                  const faceKey =
                    f.key === 'uvPrice'
                      ? data.card.uv
                      : f.key === 'matPrice'
                        ? data.card.mat
                        : f.key === 'lamPrice'
                          ? data.card.lam
                          : null;

                  return (
                    <div key={f.key} className="space-y-1.5">
                      <Label className="flex items-center justify-between gap-2 text-2xs">
                        <span>{f.label}</span>
                        {colorIdx >= 0 && colorText?.trim() && (
                          <Badge variant="outline" className="text-2xs">
                            {count === null ? 'بلا رقم' : `${count} لون`}
                          </Badge>
                        )}
                        {faceKey != null && (
                          <Badge variant="outline" className="text-2xs">
                            {faceLabel(faceKey)}
                          </Badge>
                        )}
                      </Label>
                      <NumberInput
                        
                        step="0.01"
                        value={prices[f.key] ?? 0}
                        onChange={(e) => setPrice(f.key, e.target.value)}
                      />
                      <div className="text-muted-foreground min-h-[14px] font-mono text-2xs ltr">
                        {line ? `= ${line.value.toLocaleString('en-US')}` : ''}
                        {line?.formula ? `  (${line.formula})` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* التحضير */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">ب — التحضير الطباعي</CardTitle>
              <CardDescription>
                مستثنى من سعر القطعة: تكلفة لمرة واحدة لا تتكرر في إعادة الطلب نفسه.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-x-4 gap-y-3 sm:grid-cols-3">
                {PRICE_FIELDS.prepress.map((f) => {
                  const line = result.breakdown.find((b) => b.key === f.key.replace('Price', ''));
                  return (
                    <div key={f.key} className="space-y-1.5">
                      <Label className="text-2xs">{f.label}</Label>
                      <NumberInput
                        
                        step="0.01"
                        value={prices[f.key] ?? 0}
                        onChange={(e) => setPrice(f.key, e.target.value)}
                      />
                      <div className="text-muted-foreground min-h-[14px] font-mono text-2xs ltr">
                        {line?.formula ? `(${line.formula})` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* الورق */}
          <Card className="py-0">
            <CardHeader className="pt-5">
              <CardTitle className="text-base">الورق</CardTitle>
              <CardDescription>
                السعر يُضرب في الوزن أو في عدد الألواح بحسب نوع تسعير اللوح.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="num">الرقم</TableHead>
                    <TableHead className="num">القياس</TableHead>
                    <TableHead className="num">غرام</TableHead>
                    <TableHead className="num">العدد</TableHead>
                    <TableHead className="num">الوزن</TableHead>
                    <TableHead>النوع</TableHead>
                    <TableHead className="num">سعر الشراء</TableHead>
                    <TableHead className="num w-[120px]">سعر البيع</TableHead>
                    <TableHead className="num">القيمة</TableHead>
                    <TableHead className="num">الربح</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.lines.map((l) => {
                    const base = l.priceByWeight ? l.weightKg : l.quantity;
                    const sale = (salePrices[l.id] ?? 0) * base;
                    const cost = l.purchasePrice * base;
                    return (
                      <TableRow key={l.id}>
                        <TableCell className="num text-xs">{l.code ?? '—'}</TableCell>
                        <TableCell className="num whitespace-nowrap">
                          {l.length} × {l.width}
                        </TableCell>
                        <TableCell className="num">{l.gramage}</TableCell>
                        <TableCell className="num">
                          <Num value={l.quantity} />
                        </TableCell>
                        <TableCell className="num text-xs">
                          <Num value={l.weightKg} digits={2} />
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-2xs">
                            {l.priceByWeight ? 'بالوزن' : 'باللوح'}
                          </Badge>
                        </TableCell>
                        <TableCell className="num text-xs">
                          <Num value={l.purchasePrice} digits={2} />
                        </TableCell>
                        <TableCell>
                          <NumberInput
                            
                            step="0.01"
                            value={salePrices[l.id] ?? 0}
                            onChange={(e) =>
                              setSalePrices((s) => ({
                                ...s,
                                [l.id]: Number(e.target.value) || 0,
                              }))
                            }
                            className="h-8 w-[100px]"
                          />
                        </TableCell>
                        <TableCell className="num">
                          <Num value={sale} digits={2} />
                        </TableCell>
                        <TableCell className="num">
                          <span className={sale - cost < 0 ? 'text-destructive' : 'text-success'}>
                            <Num value={sale - cost} digits={2} />
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={6} className="text-xs font-medium">
                      المجموع
                    </TableCell>
                    <TableCell className="num font-semibold">
                      <Num value={paperTotals.cost} digits={2} />
                    </TableCell>
                    <TableCell />
                    <TableCell className="num font-semibold">
                      <Num value={paperTotals.sale} digits={2} />
                    </TableCell>
                    <TableCell className="num font-semibold">
                      <Num value={paperTotals.sale - paperTotals.cost} digits={2} />
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* تفصيل الحساب */}
        <Card className="h-fit xl:sticky xl:top-0">
          <CardHeader>
            <CardTitle className="text-base">تفصيل الحساب</CardTitle>
            <CardDescription>كل بند وكيف حُسب</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(['running', 'prepress'] as const).map((group) => {
              const rows = result.breakdown.filter((b) => b.group === group);
              const total = group === 'running' ? result.running : result.prepress;
              return (
                <div key={group}>
                  <div className="text-muted-foreground mb-1.5 text-2xs font-semibold">
                    {group === 'running' ? 'التشغيل' : 'التحضير'}
                  </div>
                  <div className="space-y-1">
                    {rows.map((b) => (
                      <div key={b.key} className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="text-muted-foreground min-w-0 truncate">
                          {b.label}
                          {b.formula && (
                            <span className="ms-1 font-mono text-2xs opacity-60 ltr">
                              {b.formula}
                            </span>
                          )}
                        </span>
                        <span className="num shrink-0 font-medium">
                          <Num value={b.value} digits={2} />
                        </span>
                      </div>
                    ))}
                    {rows.length === 0 && (
                      <div className="text-muted-foreground text-xs">لا بنود بعد</div>
                    )}
                  </div>
                  <Separator className="my-2" />
                  <div className="flex items-baseline justify-between text-sm font-semibold">
                    <span>مجموع {group === 'running' ? 'التشغيل' : 'التحضير'}</span>
                    <span className={group === 'running' ? 'num text-primary' : 'num text-kraft'}>
                      <Num value={total} digits={2} />
                    </span>
                  </div>
                </div>
              );
            })}

            <Separator />

            <div className="space-y-2">
              <div className="flex items-baseline justify-between text-sm">
                <span>المجموع الكلي</span>
                <span className="num font-semibold">
                  <Num value={result.total} digits={2} />
                </span>
              </div>
              <div className="bg-success/10 border-success/30 flex items-baseline justify-between rounded-md border p-2.5">
                <span className="text-sm font-medium">سعر القطعة</span>
                <span className="num text-success text-lg font-bold">
                  <Num value={result.unitPrice} digits={2} />
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <Field label="تكلفة الورق الفعلية">
                  <Num value={paperTotals.cost} digits={2} />
                </Field>
                <Field label="هامش التشغيل" hint="التشغيل − تكلفة الورق">
                  <span
                    className={
                      result.running - paperTotals.cost < 0 ? 'text-destructive' : 'text-success'
                    }
                  >
                    <Num value={result.running - paperTotals.cost} digits={2} />
                  </span>
                </Field>
              </div>
            </div>

            <div className="text-muted-foreground flex gap-2 rounded-md border border-dashed p-2.5 text-2xs">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              استثناء التحضير من سعر القطعة مقصود: الكليشيه والقالب تكلفة لمرة واحدة لا تتكرر في
              إعادة الطلب نفسه.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* الأزرار تسكن تذييل النافذة الثابت */}
      {footerSlot &&
        createPortal(
          <>
            <Button
              variant="outline"
              className="me-auto"
              onClick={() => loadLast.mutate()}
              disabled={loadLast.isPending}
            >
              {loadLast.isPending ? <Spinner /> : <History className="size-4" />}
              عرض آخر سعر
            </Button>
            <Button variant="outline" onClick={onClose} disabled={save.isPending}>
              إلغاء
            </Button>
            <Button onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending ? <Spinner /> : <Save className="size-4" />}
              حفظ التسعيرة
            </Button>
          </>,
          footerSlot,
        )}
    </>
  );
}
