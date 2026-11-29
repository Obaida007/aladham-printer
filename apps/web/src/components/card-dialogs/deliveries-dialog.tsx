'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Package, Plus, Trash2 } from 'lucide-react';
import { splitParcels } from '@printer/domain';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { DataState, Field, Num, Spinner, StatCard } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { confirmDialog } from '@/components/ui/confirm';
import { Input } from '@/components/ui/input';
import { NumberInput } from '@/components/ui/number-input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/misc';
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
} from '@/components/ui/table';

type Payload = {
  card: { id: string; serialNumber: number; amount: number; workName: string; isReceived: boolean };
  deliveries: Array<{
    id: string;
    number: string | null;
    amount: number;
    inside: number;
    date: string;
    note: string;
    parcels: number;
    extra: number;
  }>;
  status: { delivered: number; remaining: number; isExcess: boolean; progress: number };
};

function fmtDate(s: string) {
  const d = new Date(s);
  return Number.isNaN(d.getTime())
    ? '—'
    : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

/** نافذة وصولات التسليم لبطاقة واحدة */
export function DeliveriesDialog({
  open,
  onOpenChange,
  cardId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  cardId: string;
}) {
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['deliveries', cardId],
    queryFn: () => api.get<Payload>(`/cards/${cardId}/deliveries`),
    enabled: open,
  });

  const [number, setNumber] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [inside, setInside] = React.useState('');
  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = React.useState('');

  const preview = splitParcels(Number(amount) || 0, Number(inside) || 0);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['deliveries', cardId] });
    qc.invalidateQueries({ queryKey: ['card', cardId] });
    qc.invalidateQueries({ queryKey: ['cards'] });
    qc.invalidateQueries({ queryKey: ['delivery-cards'] });
  };

  const create = useMutation({
    mutationFn: () =>
      api.post(`/cards/${cardId}/deliveries`, {
        number: number || undefined,
        amount: Number(amount),
        inside: Number(inside) || 0,
        date,
        note,
      }),
    onSuccess: () => {
      toast.success('سُجِّل وصل التسليم');
      setNumber('');
      setAmount('');
      setNote('');
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل التسجيل'),
  });

  const remove = useMutation({
    mutationFn: (deliveryId: string) => api.delete(`/cards/${cardId}/deliveries/${deliveryId}`),
    onSuccess: () => {
      toast.success('حُذف الوصل');
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحذف'),
  });

  const canSubmit = Number(amount) > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="2xl" flush>
        <DialogBar>
          <div className="min-w-0">
            <DialogTitle>
              وصولات التسليم {data ? `· بطاقة ${data.card.serialNumber}` : ''}
            </DialogTitle>
            <DialogDescription className="mt-0.5 truncate text-xs">
              {data
                ? `${data.card.workName} — الطرود = الكمية ÷ محتوى الطرد`
                : 'جارٍ التحميل…'}
            </DialogDescription>
          </div>
        </DialogBar>

        <DialogBody>
          <DataState loading={isLoading} error={error} rows={5}>
            {data && (
              <>
                <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard label="كمية البطاقة" value={<Num value={data.card.amount} />} />
                  <StatCard
                    label="المسلَّم"
                    value={<Num value={data.status.delivered} />}
                    tone="primary"
                  />
                  <StatCard
                    label={data.status.isExcess ? 'زيادة في التسليم' : 'المتبقي'}
                    value={<Num value={Math.abs(data.status.remaining)} />}
                    tone={
                      data.status.isExcess
                        ? 'warning'
                        : data.status.remaining === 0
                          ? 'success'
                          : 'default'
                    }
                  />
                  <StatCard
                    label="نسبة الإنجاز"
                    value={<Num value={data.status.progress} />}
                    unit="%"
                    tone={data.status.progress >= 100 ? 'success' : 'default'}
                  />
                </div>

                <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-base">وصل جديد</CardTitle>
                      <CardDescription>
                        أول تسليم يضع البطاقة في طور العمل، وتكتمل تلقائياً عند تغطية الكمية.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-2xs">رقم التسليم</Label>
                          <Input value={number} onChange={(e) => setNumber(e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-2xs">التاريخ</Label>
                          <DatePicker value={date} onChange={setDate} />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-2xs">الكمية</Label>
                          <NumberInput
                            
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-2xs">محتوى الطرد</Label>
                          <NumberInput
                            
                            value={inside}
                            onChange={(e) => setInside(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="bg-muted/40 grid grid-cols-2 gap-3 rounded-lg border p-3">
                        <Field label="الطرود">
                          <Num value={preview.parcels} />
                        </Field>
                        <Field label="المحتوى الاضافي">
                          <Num value={preview.extra} />
                        </Field>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-2xs">ملاحظة</Label>
                        <Textarea
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          rows={2}
                        />
                      </div>

                      <Button
                        className="w-full"
                        onClick={() => create.mutate()}
                        disabled={!canSubmit || create.isPending}
                      >
                        {create.isPending ? <Spinner /> : <Plus className="size-4" />}
                        تسجيل الوصل
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="py-0">
                    <CardContent className="px-0">
                      <DataState
                        empty={data.deliveries.length === 0}
                        emptyText="لا وصولات مسجَّلة بعد"
                      >
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="num">رقم التسليم</TableHead>
                              <TableHead className="num">التاريخ</TableHead>
                              <TableHead className="num">الكمية</TableHead>
                              <TableHead className="num">محتوى الطرد</TableHead>
                              <TableHead className="num">الطرود</TableHead>
                              <TableHead className="num">الاضافي</TableHead>
                              <TableHead>ملاحظة</TableHead>
                              <TableHead className="w-10" />
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {data.deliveries.map((d) => (
                              <TableRow key={d.id}>
                                <TableCell className="num text-xs">{d.number ?? '—'}</TableCell>
                                <TableCell className="num text-xs">{fmtDate(d.date)}</TableCell>
                                <TableCell className="num font-medium">
                                  <Num value={d.amount} />
                                </TableCell>
                                <TableCell className="num">
                                  <Num value={d.inside} />
                                </TableCell>
                                <TableCell className="num">
                                  <span className="inline-flex items-center gap-1">
                                    <Package className="text-muted-foreground size-3" />
                                    <Num value={d.parcels} />
                                  </span>
                                </TableCell>
                                <TableCell className="num">
                                  <Num value={d.extra} />
                                </TableCell>
                                <TableCell className="text-muted-foreground max-w-[160px] truncate text-xs">
                                  {d.note || '—'}
                                </TableCell>
                                <TableCell>
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-destructive"
                                    onClick={async () => {
                                      const ok = await confirmDialog({
                                        title: 'حذف هذا الوصل؟',
                                        description: `كمية ${d.amount.toLocaleString('en-US')} بتاريخ ${fmtDate(d.date)}`,
                                        okText: 'حذف',
                                        destructive: true,
                                      });
                                      if (ok) remove.mutate(d.id);
                                    }}
                                  >
                                    <Trash2 className="size-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                          <TableFooter>
                            <TableRow>
                              <TableCell colSpan={2} className="text-xs font-medium">
                                المجموع
                              </TableCell>
                              <TableCell className="num font-semibold">
                                <Num value={data.status.delivered} />
                              </TableCell>
                              <TableCell colSpan={5} />
                            </TableRow>
                          </TableFooter>
                        </Table>
                      </DataState>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </DataState>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
