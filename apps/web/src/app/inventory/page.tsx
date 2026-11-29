'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDownUp, Leaf, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { calcWeight, roundWeight } from '@printer/domain';
import { toast } from 'sonner';
import { api, qs } from '@/lib/api';
import { DataState, Num, PageHeader, Spinner, StatCard } from '@/components/shared';
import { useDebounced } from '@/lib/hooks';
import { IntakeDialog } from '@/components/inventory/intake-dialog';
import { Button } from '@/components/ui/button';
import { confirmDialog } from '@/components/ui/confirm';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton, Switch } from '@/components/ui/misc';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TableCell, TableRow } from '@/components/ui/table';
import { DataGrid } from '@/components/ui/data-grid';
import { inventoryGridColumns } from '@/features/inventory/grid-columns';
import { sheetTotals, type Lookup, type Sheet } from '@/features/inventory/types';

const blank = {
  traderId: '',
  stockId: '',
  classId: '',
  docNumber: '',
  gramage: '',
  code: '',
  width: '',
  length: '',
  source: '',
  price: '',
  priceByWeight: false,
  purchaseDate: new Date().toISOString().slice(0, 10),
  quantity: '',
};

function InventoryScreen() {
  const qc = useQueryClient();
  const [q, setQ] = React.useState('');
  const [classId, setClassId] = React.useState('all');
  const [stockId, setStockId] = React.useState('all');
  const [inStock, setInStock] = React.useState(false);
  const [editing, setEditing] = React.useState<Sheet | null>(null);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({ ...blank });
  const [intakeOpen, setIntakeOpen] = React.useState(false);
  const debounced = useDebounced(q, 300);

  // ‎?intake=1 يأتي من الشريط الجانبي أو من المسار القديم /inventory/intake.
  // نقرأه من العنوان مباشرةً لأن useSearchParams يعود فارغاً في أول تصيير
  // لصفحة مُولَّدة مسبقاً، فيضيع المعامل قبل أن يصل إلينا.
  const router = useRouter();
  const params = useSearchParams();
  const intakeParam = params.get('intake');
  React.useEffect(() => {
    const flag =
      intakeParam ?? new URLSearchParams(window.location.search).get('intake');
    if (!flag) return;
    setIntakeOpen(true);
    router.replace('/inventory', { scroll: false });
  }, [intakeParam, router]);

  const { data: classes } = useQuery({
    queryKey: ['classes'],
    queryFn: () => api.get<Lookup[]>('/classes'),
  });
  const { data: stocks } = useQuery({
    queryKey: ['stocks'],
    queryFn: () => api.get<Lookup[]>('/stocks'),
  });
  const { data: traders } = useQuery({
    queryKey: ['traders'],
    queryFn: () => api.get<Lookup[]>('/traders'),
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['sheets', debounced, classId, stockId, inStock],
    queryFn: () =>
      api.get<Sheet[]>(
        `/sheets${qs({
          q: debounced || undefined,
          classId: classId === 'all' ? undefined : classId,
          stockId: stockId === 'all' ? undefined : stockId,
          inStock: inStock ? 'true' : undefined,
        })}`,
      ),
  });

  const openNew = () => {
    setEditing(null);
    setForm({
      ...blank,
      traderId: traders?.[0] ? String(traders[0].id) : '',
      stockId: stocks?.[0] ? String(stocks[0].id) : '',
      classId: classes?.[0] ? String(classes[0].id) : '',
    });
    setOpen(true);
  };

  const openEdit = (s: Sheet) => {
    setEditing(s);
    setForm({
      traderId: String(s.traderId),
      stockId: String(s.stockId),
      classId: String(s.classId),
      docNumber: s.docNumber != null ? String(s.docNumber) : '',
      gramage: String(s.gramage),
      code: s.code ?? '',
      width: String(s.width),
      length: String(s.length),
      source: s.source ?? '',
      price: String(s.price),
      priceByWeight: s.priceByWeight,
      purchaseDate: s.purchaseDate ? s.purchaseDate.slice(0, 10) : '',
      quantity: String(s.quantity),
    });
    setOpen(true);
  };

  const body = () => ({
    traderId: Number(form.traderId),
    stockId: Number(form.stockId),
    classId: Number(form.classId),
    docNumber: form.docNumber ? Number(form.docNumber) : undefined,
    gramage: Number(form.gramage),
    code: form.code || undefined,
    width: Number(form.width),
    length: Number(form.length),
    source: form.source || undefined,
    price: Number(form.price) || 0,
    priceByWeight: form.priceByWeight,
    purchaseDate: form.purchaseDate || undefined,
    quantity: Number(form.quantity) || 0,
  });

  const save = useMutation({
    mutationFn: () =>
      editing ? api.patch(`/sheets/${editing.id}`, body()) : api.post('/sheets', body()),
    onSuccess: () => {
      toast.success(editing ? 'تم تحديث اللوح' : 'تمت إضافة اللوح');
      setOpen(false);
      qc.invalidateQueries({ queryKey: ['sheets'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحفظ'),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/sheets/${id}`),
    onSuccess: () => {
      toast.success('حُذف اللوح');
      qc.invalidateQueries({ queryKey: ['sheets'] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحذف'),
  });

  const reorder = useMutation({
    mutationFn: () => api.post<{ message: string; updated: number }>('/sheets/reorder'),
    onSuccess: (r) => {
      toast.success(r.message, {
        description: r.updated > 0 ? `تغيّر ترتيب ${r.updated} سطر` : 'الترتيب كان صحيحاً',
      });
      qc.invalidateQueries({ queryKey: ['sheets'] });
    },
  });

  // المخزون قد يحوي آلاف السطور: نرسم شريحة ونزيدها بالطلب بدل تجميد الصفحة
  const columns = React.useMemo(() => inventoryGridColumns(), []);
  const totals = React.useMemo(() => sheetTotals(data), [data]);

  const previewWeight = roundWeight(
    calcWeight(
      Number(form.width) || 0,
      Number(form.length) || 0,
      Number(form.gramage) || 0,
      Number(form.quantity) || 0,
    ),
  );

  return (
    <>
      <PageHeader
        eyebrow="المخزون"
        title="مخزون الكرتون"
        description="جدول اختيار اللوح في البطاقات يعرض فقط ما عدده 2 أو أكثر — اللوح الأخير والصفري مستبعدان تلقائياً."
      >
        <Button variant="outline" onClick={() => reorder.mutate()} disabled={reorder.isPending}>
          {reorder.isPending ? <Spinner /> : <ArrowDownUp className="size-4" />}
          إعادة الترتيب
        </Button>
        <Button variant="outline" onClick={() => setIntakeOpen(true)}>
          <Package className="size-4" />
          إدخال دفعة
        </Button>
        <Button onClick={openNew}>
          <Plus className="size-4" />
          لوح جديد
        </Button>
      </PageHeader>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="سطور المخزون" value={<Num value={totals.lines} />} />
        <StatCard label="عدد الألواح" value={<Num value={totals.sheets} />} tone="kraft" />
        <StatCard label="الوزن" value={<Num value={totals.weight} digits={1} />} unit="كغ" />
        <StatCard label="القيمة" value={<Num value={totals.value} digits={0} />} />
        <StatCard
          label="على وشك النفاد"
          value={<Num value={totals.low} />}
          hint="العدد أقل من 2"
          tone={totals.low > 0 ? 'warning' : 'success'}
        />
      </div>


      <DataGrid
        rows={data}
        columns={columns}
        rowKey={(s) => s.id}
        loading={isLoading}
        error={error}
        emptyText="لا ألواح مطابقة"
        unit="لوح"
        search={{
          placeholder: 'الرقم أو المصدر…',
          value: q,
          onChange: setQ,
        }}
        toolbar={
          <>
              <Select value={classId} onValueChange={setClassId}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="الصنف" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل الأصناف</SelectItem>
                  {classes?.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={stockId} onValueChange={setStockId}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="المستودع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل المستودعات</SelectItem>
                  {stocks?.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={inStock} onCheckedChange={setInStock} />
                المتوفر فقط (≥ 2)
              </label>
          </>
        }
        actionsWidth="w-20"
        actions={(s) => (
          <>
            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(s)}>
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive"
              onClick={async () => {
                const ok = await confirmDialog({
                  title: 'حذف هذا اللوح من المخزون؟',
                  description: `${s.class.name} · ${s.length} × ${s.width} · ${s.gramage} غرام · العدد ${s.quantity}`,
                  okText: 'حذف',
                  destructive: true,
                });
                if (ok) remove.mutate(s.id);
              }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </>
        )}
        renderFooter={(rows) => {
          const t = sheetTotals(rows);
          return (
            <TableRow>
              <TableCell colSpan={5} className="text-xs font-medium">
                المجموع
              </TableCell>
              <TableCell className="num font-semibold">
                <Num value={t.sheets} />
              </TableCell>
              <TableCell />
              <TableCell className="num font-semibold">
                <Num value={t.weight} digits={1} />
              </TableCell>
              <TableCell colSpan={5} />
            </TableRow>
          );
        }}
      />

      <IntakeDialog open={intakeOpen} onOpenChange={setIntakeOpen} />

      {/* نموذج اللوح */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle>{editing ? 'تعديل اللوح' : 'لوح كرتون جديد'}</DialogTitle>
            <DialogDescription>
              القياسات بالسنتيمتر، والوزن يُحسب تلقائياً من القياس والغراماج والعدد.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-2xs">الصنف</Label>
              <Select value={form.classId} onValueChange={(v) => setForm((f) => ({ ...f, classId: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر…" />
                </SelectTrigger>
                <SelectContent>
                  {classes?.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-2xs">المستودع</Label>
              <Select value={form.stockId} onValueChange={(v) => setForm((f) => ({ ...f, stockId: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر…" />
                </SelectTrigger>
                <SelectContent>
                  {stocks?.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-2xs">التاجر</Label>
              <Select value={form.traderId} onValueChange={(v) => setForm((f) => ({ ...f, traderId: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر…" />
                </SelectTrigger>
                <SelectContent>
                  {traders?.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(
              [
                ['code', 'الرقم', 'text'],
                ['gramage', 'الغراماج', 'number'],
                ['docNumber', 'رقم المستند', 'number'],
                ['length', 'الطول (سم)', 'number'],
                ['width', 'العرض (سم)', 'number'],
                ['quantity', 'العدد', 'number'],
                ['source', 'المصدر', 'text'],
                ['price', 'السعر', 'number'],
                ['purchaseDate', 'تاريخ الشراء', 'date'],
              ] as const
            ).map(([key, label, type]) => (
              <div key={key} className="space-y-1.5">
                <Label className="text-2xs">{label}</Label>
                <Input
                  type={type}
                  step={type === 'number' ? '0.01' : undefined}
                  value={form[key] as string}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}

            <label className="col-span-full flex items-center gap-3 text-sm">
              <Switch
                checked={form.priceByWeight}
                onCheckedChange={(v) => setForm((f) => ({ ...f, priceByWeight: v }))}
              />
              السعر بالكيلوغرام (بدل سعر اللوح)
            </label>

            <div className="bg-muted/40 col-span-full rounded-lg border p-3 text-sm">
              وزن الرصيد المحسوب: <span className="num font-semibold">{previewWeight}</span> كغ
              <span className="text-muted-foreground ms-2 font-mono text-2xs ltr">
                {form.length || 0} × {form.width || 0} × {form.gramage || 0} × {form.quantity || 0} ÷
                10,000,000
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending ? <Spinner /> : null}
              {editing ? 'تحديث' : 'إضافة'}
            </Button>
            <Button variant="outline" onClick={() => setOpen(false)}>
              إلغاء
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function InventoryPage() {
  return (
    <React.Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <InventoryScreen />
    </React.Suspense>
  );
}
