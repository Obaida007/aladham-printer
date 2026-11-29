'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Info,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { calcWeight, roundWeight } from '@printer/domain';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Num, Spinner } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { NumberInput } from '@/components/ui/number-input';
import { Badge } from '@/components/ui/badge';
import { Combobox } from '@/components/ui/combobox';
import { Switch, Textarea } from '@/components/ui/misc';
import { Col, FormColItem, FormSection } from '@/components/ui/form';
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
  TableShell,
} from '@/components/ui/table';
import type { Lookup } from '@/features/inventory/types';

interface Row {
  gramage: string;
  code: string;
  length: string;
  width: string;
  source: string;
  price: string;
  priceByWeight: boolean;
  quantity: string;
}

const emptyRow: Row = {
  gramage: '',
  code: '',
  length: '',
  width: '',
  source: '',
  price: '',
  priceByWeight: false,
  quantity: '',
};

/** السطر مكتمل حين تكفي حقوله لإنشاء لوح في المخزن */
const isComplete = (r: Row) =>
  Number(r.gramage) > 0 && Number(r.length) > 0 && Number(r.width) > 0 && Number(r.quantity) > 0;

/** السطر فارغ تماماً — لا يُحسب ناقصاً ولا يمنع الحفظ */
const isBlank = (r: Row) =>
  !r.gramage && !r.code && !r.length && !r.width && !r.source && !r.price && !r.quantity;

const rowWeight = (r: Row) =>
  roundWeight(
    calcWeight(Number(r.width) || 0, Number(r.length) || 0, Number(r.gramage) || 0, Number(r.quantity) || 0),
  );

/**
 * إدخال دفعة ألواح — مقابل شاشة «تحميل اعداد الكرتون» (frm_excel).
 *
 * أُعيد تصميمها على ثلاث خطوات مرقَّمة بدل عمودين متجاورين: بيانات الدفعة
 * أولاً لأنها تنطبق على كل السطور، ثم إدخال السطور (لصقاً من Excel أو
 * يدوياً)، ثم المراجعة والحفظ. وكل سطر يقول حالته بنفسه: مكتمل أو ناقص
 * أو فارغ — بدل أن يُفاجأ المستخدم بأن الحفظ أخذ بعض سطوره وترك بعضها.
 */
export function IntakeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const qc = useQueryClient();
  const [traderId, setTraderId] = React.useState('');
  const [stockId, setStockId] = React.useState('');
  const [classId, setClassId] = React.useState('');
  const [docNumber, setDocNumber] = React.useState('');
  const [purchaseDate, setPurchaseDate] = React.useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [rows, setRows] = React.useState<Row[]>([{ ...emptyRow }]);
  const [paste, setPaste] = React.useState('');
  const [showPaste, setShowPaste] = React.useState(false);

  const lookups = {
    classes: useQuery({
      queryKey: ['classes'],
      queryFn: () => api.get<Lookup[]>('/classes'),
      enabled: open,
    }),
    stocks: useQuery({
      queryKey: ['stocks'],
      queryFn: () => api.get<Lookup[]>('/stocks'),
      enabled: open,
    }),
    traders: useQuery({
      queryKey: ['traders'],
      queryFn: () => api.get<Lookup[]>('/traders'),
      enabled: open,
    }),
  };

  // أول خيار في كل قائمة يُختار تلقائياً، فالدفعة غالباً من التاجر نفسه
  React.useEffect(() => {
    if (!traderId && lookups.traders.data?.[0]) setTraderId(String(lookups.traders.data[0].id));
    if (!stockId && lookups.stocks.data?.[0]) setStockId(String(lookups.stocks.data[0].id));
    if (!classId && lookups.classes.data?.[0]) setClassId(String(lookups.classes.data[0].id));
  }, [lookups.traders.data, lookups.stocks.data, lookups.classes.data, traderId, stockId, classId]);

  const setRow = (i: number, patch: Partial<Row>) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  const addRow = () => setRows((r) => [...r, { ...emptyRow }]);
  const duplicateRow = (i: number) =>
    setRows((r) => [...r.slice(0, i + 1), { ...r[i], code: '' }, ...r.slice(i + 1)]);
  const removeRow = (i: number) =>
    setRows((r) => (r.length === 1 ? [{ ...emptyRow }] : r.filter((_, idx) => idx !== i)));

  const complete = rows.filter(isComplete);
  const incomplete = rows.filter((r) => !isComplete(r) && !isBlank(r));

  const totals = complete.reduce(
    (acc, r) => {
      const w = rowWeight(r);
      acc.sheets += Number(r.quantity);
      acc.weight += w;
      acc.value += r.priceByWeight
        ? Number(r.price || 0) * w
        : Number(r.price || 0) * Number(r.quantity);
      return acc;
    },
    { sheets: 0, weight: 0, value: 0 },
  );

  /** لصق من Excel: غراماج ⇥ رقم ⇥ طول ⇥ عرض ⇥ مصدر ⇥ سعر ⇥ عدد */
  const applyPaste = () => {
    const parsed: Row[] = paste
      .split(/\r?\n/)
      .map((line) => line.split(/\t|,|;/).map((c) => c.trim()))
      .filter((cells) => cells.length >= 4 && Number(cells[0]) > 0)
      .map((c) => ({
        gramage: c[0] ?? '',
        code: c[1] ?? '',
        length: c[2] ?? '',
        width: c[3] ?? '',
        source: c[4] ?? '',
        price: c[5] ?? '',
        priceByWeight: false,
        quantity: c[6] ?? '',
      }));

    if (parsed.length === 0) {
      toast.error('لم يُقرأ أي سطر صالح', {
        description: 'الترتيب المتوقَّع: غراماج · رقم · طول · عرض · مصدر · سعر · عدد',
      });
      return;
    }
    // اللصق يُضاف إلى ما أُدخل لا يمحوه
    setRows((prev) => [...prev.filter((r) => !isBlank(r)), ...parsed]);
    setPaste('');
    setShowPaste(false);
    toast.success(`أُضيف ${parsed.length} سطر`);
  };

  const reset = () => {
    setRows([{ ...emptyRow }]);
    setDocNumber('');
    setPaste('');
    setShowPaste(false);
  };

  const submit = useMutation({
    mutationFn: () =>
      api.post<{ count: number }>('/sheets/bulk', {
        traderId: Number(traderId),
        stockId: Number(stockId),
        classId: Number(classId),
        docNumber: docNumber ? Number(docNumber) : undefined,
        purchaseDate,
        rows: complete.map((r) => ({
          gramage: Number(r.gramage),
          code: r.code || undefined,
          length: Number(r.length),
          width: Number(r.width),
          source: r.source || undefined,
          price: Number(r.price) || 0,
          priceByWeight: r.priceByWeight,
          quantity: Number(r.quantity),
        })),
      }),
    onSuccess: (res) => {
      toast.success(`أُضيف ${res.count} لوح إلى المخزون`);
      qc.invalidateQueries({ queryKey: ['sheets'] });
      reset();
      onOpenChange(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الإدخال'),
  });

  const batchReady = Boolean(traderId && stockId && classId);
  const canSave = batchReady && complete.length > 0 && !submit.isPending;

  const options = (list: Lookup[] | undefined) =>
    (list ?? []).map((o) => ({ value: String(o.id), label: o.name }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="full"
        flush
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogBar>
          <div className="min-w-0 flex-1">
            <DialogTitle>إدخال دفعة ألواح</DialogTitle>
            <DialogDescription className="mt-0.5 text-xs">
              كل سطر يصبح سطر مخزون مستقلاً، وتُسجَّل له حركة إدخال في سجل المخزون.
            </DialogDescription>
          </div>
        </DialogBar>

        <DialogBody>
          <div className="space-y-7">
            <FormSection
              title={<StepTitle n={1} text="بيانات الدفعة" />}
              description="تنطبق على كل السطور"
            >
              <FormColItem label="التاجر" required md={6}>
                <Combobox
                  options={options(lookups.traders.data)}
                  value={traderId}
                  onValueChange={setTraderId}
                  placeholder="اختر التاجر…"
                />
              </FormColItem>
              <FormColItem label="المستودع" required md={6}>
                <Combobox
                  options={options(lookups.stocks.data)}
                  value={stockId}
                  onValueChange={setStockId}
                  placeholder="اختر المستودع…"
                />
              </FormColItem>
              <FormColItem label="الصنف" required md={6} hint="يمكن تغييره لكل سطر لاحقاً">
                <Combobox
                  options={options(lookups.classes.data)}
                  value={classId}
                  onValueChange={setClassId}
                  placeholder="اختر الصنف…"
                />
              </FormColItem>
              <FormColItem label="رقم المستند" md={3}>
                <NumberInput value={docNumber} onChange={(e) => setDocNumber(e.target.value)} />
              </FormColItem>
              <FormColItem label="تاريخ الشراء" md={3}>
                <DatePicker value={purchaseDate} onChange={setPurchaseDate} />
              </FormColItem>
            </FormSection>

            <FormSection
              title={<StepTitle n={2} text="سطور الألواح" />}
              description="القياس بالسنتيمتر · الوزن يُحسب تلقائياً"
              action={
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={showPaste ? 'default' : 'outline'}
                    onClick={() => setShowPaste((v) => !v)}
                  >
                    <ClipboardPaste className="size-4" />
                    لصق من Excel
                  </Button>
                  <Button size="sm" variant="outline" onClick={addRow}>
                    <Plus className="size-4" />
                    سطر
                  </Button>
                </div>
              }
            >
              {showPaste && (
                <Col span={24}>
                  <div className="bg-muted/30 space-y-2 rounded-lg border p-3">
                    <p className="text-muted-foreground flex items-center gap-1.5 text-2xs">
                      <Info className="size-3.5 shrink-0" />
                      انسخ الأعمدة من Excel بهذا الترتيب: غراماج · رقم · طول · عرض · مصدر · سعر ·
                      عدد — والسطور تُضاف إلى الموجود لا تمحوه.
                    </p>
                    <Textarea
                      value={paste}
                      onChange={(e) => setPaste(e.target.value)}
                      rows={4}
                      placeholder={'275\tA-275\t93.5\t72.5\tمستورد\t1250\t500'}
                      className="font-mono text-xs ltr"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={applyPaste} disabled={!paste.trim()}>
                        قراءة السطور
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setShowPaste(false)}>
                        إلغاء
                      </Button>
                    </div>
                  </div>
                </Col>
              )}

              <Col span={24}>
                <TableShell minRows={4} maxHeight="calc(100dvh - 520px)">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-9" />
                        <TableHead className="num w-[86px]">غراماج *</TableHead>
                        <TableHead className="w-[104px]">الرقم</TableHead>
                        <TableHead className="num w-[84px]">الطول *</TableHead>
                        <TableHead className="num w-[84px]">العرض *</TableHead>
                        <TableHead className="w-[116px]">المصدر</TableHead>
                        <TableHead className="num w-[96px]">السعر</TableHead>
                        <TableHead className="w-[72px]">بالكيلو</TableHead>
                        <TableHead className="num w-[86px]">العدد *</TableHead>
                        <TableHead className="num">الوزن</TableHead>
                        <TableHead className="w-20" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.map((r, i) => {
                        const done = isComplete(r);
                        const blank = isBlank(r);
                        return (
                          <TableRow key={i} className={cn(!done && !blank && 'bg-warning/5')}>
                            {/* حالة السطر: مكتمل · ناقص · فارغ */}
                            <TableCell className="p-1 text-center">
                              {done ? (
                                <CheckCircle2 className="text-success mx-auto size-4" />
                              ) : blank ? (
                                <span className="text-muted-foreground/40 num text-2xs">
                                  {i + 1}
                                </span>
                              ) : (
                                <AlertTriangle className="text-warning mx-auto size-4" />
                              )}
                            </TableCell>
                            {(
                              [
                                ['gramage', true],
                                ['code', false],
                                ['length', true],
                                ['width', true],
                                ['source', false],
                                ['price', true],
                              ] as const
                            ).map(([key, numeric]) =>
                              numeric ? (
                                <TableCell key={key} className="p-1">
                                  <NumberInput
                                    value={r[key]}
                                    onChange={(e) => setRow(i, { [key]: e.target.value })}
                                    className="h-8"
                                  />
                                </TableCell>
                              ) : (
                                <TableCell key={key} className="p-1">
                                  <Input
                                    value={r[key]}
                                    onChange={(e) => setRow(i, { [key]: e.target.value })}
                                    className="h-8"
                                  />
                                </TableCell>
                              ),
                            )}
                            <TableCell className="p-1 text-center">
                              <Switch
                                checked={r.priceByWeight}
                                onCheckedChange={(v) => setRow(i, { priceByWeight: v })}
                              />
                            </TableCell>
                            <TableCell className="p-1">
                              <NumberInput
                                value={r.quantity}
                                onChange={(e) => setRow(i, { quantity: e.target.value })}
                                className="h-8"
                              />
                            </TableCell>
                            <TableCell className="num text-xs">
                              <Num value={rowWeight(r)} digits={1} />
                            </TableCell>
                            <TableCell className="p-1">
                              <div className="flex gap-0.5">
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label="تكرار السطر"
                                  title="تكرار السطر"
                                  onClick={() => duplicateRow(i)}
                                >
                                  <Copy className="size-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label="حذف السطر"
                                  className="text-destructive"
                                  onClick={() => removeRow(i)}
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                    <TableFooter>
                      <TableRow>
                        <TableCell colSpan={8} className="text-xs font-medium">
                          مجموع السطور المكتملة
                        </TableCell>
                        <TableCell className="num font-semibold">
                          <Num value={totals.sheets} />
                        </TableCell>
                        <TableCell className="num font-semibold">
                          <Num value={totals.weight} digits={1} />
                        </TableCell>
                        <TableCell />
                      </TableRow>
                    </TableFooter>
                  </Table>
                </TableShell>
              </Col>
            </FormSection>

            <FormSection
              title={<StepTitle n={3} text="المراجعة" />}
              description="ما يُحفظ هو السطور المكتملة وحدها"
            >
              <Col xs={12} md={6}>
                <SummaryTile label="سطور ستُحفظ" value={complete.length} tone="success" />
              </Col>
              <Col xs={12} md={6}>
                <SummaryTile
                  label="سطور ناقصة"
                  value={incomplete.length}
                  tone={incomplete.length > 0 ? 'warning' : 'muted'}
                  hint={incomplete.length > 0 ? 'لن تُحفظ' : undefined}
                />
              </Col>
              <Col xs={12} md={6}>
                <SummaryTile label="مجموع الألواح" value={totals.sheets} />
              </Col>
              <Col xs={12} md={6}>
                <SummaryTile
                  label="الوزن الكلي"
                  value={`${totals.weight.toFixed(1)} كغ`}
                  hint={`القيمة ${totals.value.toLocaleString('en-US')}`}
                />
              </Col>

              {!batchReady && (
                <Col span={24}>
                  <div className="border-warning/40 bg-warning/10 text-warning flex items-center gap-2 rounded-lg border p-3 text-xs">
                    <AlertTriangle className="size-4 shrink-0" />
                    اختر التاجر والمستودع والصنف في الخطوة الأولى قبل الحفظ.
                  </div>
                </Col>
              )}
            </FormSection>
          </div>
        </DialogBody>

        <DialogBarFooter>
          <div className="me-auto flex items-center gap-2 text-xs">
            <Badge variant={complete.length > 0 ? 'soft-success' : 'outline'}>
              {complete.length} جاهز
            </Badge>
            {incomplete.length > 0 && (
              <Badge variant="soft-warning">{incomplete.length} ناقص</Badge>
            )}
          </div>
          <Button variant="outline" onClick={reset} disabled={submit.isPending}>
            تفريغ السطور
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submit.isPending}>
            إلغاء
          </Button>
          <Button onClick={() => submit.mutate()} disabled={!canSave}>
            {submit.isPending ? <Spinner /> : <Save className="size-4" />}
            حفظ {complete.length > 0 ? `(${complete.length})` : ''}
          </Button>
        </DialogBarFooter>
      </DialogContent>
    </Dialog>
  );
}

/** رقم الخطوة في دائرة، فتُقرأ الشاشة ثلاث خطوات لا كتلة واحدة */
function StepTitle({ n, text }: { n: number; text: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="bg-primary text-primary-foreground num grid size-5 shrink-0 place-items-center rounded-full text-2xs font-bold">
        {n}
      </span>
      {text}
    </span>
  );
}

function SummaryTile({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: 'default' | 'success' | 'warning' | 'muted';
}) {
  const tones = {
    default: 'text-foreground',
    success: 'text-success',
    warning: 'text-warning',
    muted: 'text-muted-foreground',
  } as const;
  return (
    <div className="bg-muted/30 rounded-lg border p-3">
      <div className="text-muted-foreground text-2xs">{label}</div>
      <div className={cn('num mt-1 text-lg font-bold', tones[tone])}>{value}</div>
      {hint && <div className="text-muted-foreground mt-0.5 text-2xs">{hint}</div>}
    </div>
  );
}
