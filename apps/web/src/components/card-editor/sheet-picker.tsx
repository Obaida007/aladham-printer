'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Leaf, Scissors, Search } from 'lucide-react';
import { api, qs } from '@/lib/api';
import { cn } from '@/lib/utils';
import { DataState, Num } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NumberInput } from '@/components/ui/number-input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { SheetCandidate } from './use-card-form';

/**
 * جدول اختيار اللوح — مقابل زر «كرتون جديد» في البطاقة الأصلية.
 * يُرتَّب تصاعدياً بالهدر فيظهر الخيار الأوفر أولاً، ويُستبعد ما عدده أقل من 2.
 * اللوح الذي لم يُستخدم في أي بطاقة من قبل يُعلَّم — الأصل كان يلوّنه أخضر.
 */
export function SheetPicker({
  open,
  onOpenChange,
  formWidth,
  formLength,
  gramage,
  chosenIds,
  suggest,
  onPick,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  formWidth: number;
  formLength: number;
  gramage: number;
  chosenIds: string[];
  suggest: (tafsel: number, available: number) => number;
  onPick: (sheet: SheetCandidate, quantity: number) => void;
}) {
  const [gramFrom, setGramFrom] = React.useState(String(gramage || ''));
  const [gramTo, setGramTo] = React.useState('');
  const [classId, setClassId] = React.useState('all');
  const [search, setSearch] = React.useState('');
  const [cursor, setCursor] = React.useState(0);

  React.useEffect(() => {
    if (open) setGramFrom(String(gramage || ''));
  }, [open, gramage]);

  const { data: classes } = useQuery({
    queryKey: ['classes'],
    queryFn: () => api.get<Array<{ id: number; name: string }>>('/classes'),
    enabled: open,
  });

  const enabled = open && formWidth > 0 && formLength > 0 && Number(gramFrom) > 0;

  const { data, isLoading, error } = useQuery({
    queryKey: ['candidates', formWidth, formLength, gramFrom, gramTo, classId],
    queryFn: () =>
      api.get<SheetCandidate[]>(
        `/sheets/candidates${qs({
          formWidth,
          formLength,
          gramageFrom: gramFrom,
          gramageTo: gramTo || undefined,
          classId: classId === 'all' ? undefined : classId,
        })}`,
      ),
    enabled,
  });

  const rows = React.useMemo(() => {
    const list = data ?? [];
    if (!search.trim()) return list;
    const s = search.trim().toLowerCase();
    return list.filter(
      (r) =>
        r.code?.toLowerCase().includes(s) ||
        r.source?.toLowerCase().includes(s) ||
        r.class.name.toLowerCase().includes(s) ||
        r.trader.name.toLowerCase().includes(s),
    );
  }, [data, search]);

  React.useEffect(() => setCursor(0), [rows.length]);

  const pick = React.useCallback(
    (row: SheetCandidate) => {
      if (row.tafsel === 0) return;
      if (chosenIds.includes(row.id)) return;
      onPick(row, Math.max(1, suggest(row.tafsel, row.quantity)));
      onOpenChange(false);
    },
    [chosenIds, onPick, onOpenChange, suggest],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(rows.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter' && rows[cursor]) {
      e.preventDefault();
      pick(rows[cursor]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[88vh] overflow-hidden sm:max-w-[1100px]"
        onKeyDown={onKeyDown}
      >
        <DialogHeader>
          <DialogTitle>اختيار لوح الكرتون</DialogTitle>
          <DialogDescription>
            مرتَّب تصاعدياً بالهدر — الخيار الأوفر في الأعلى. اضغط Enter أو انقر مرّتين للإضافة.
            العدد المقترح = الباقي ÷ التفصيل، محدوداً بالمتوفر.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1.5">
            <Label className="text-2xs">غراماج من</Label>
            <NumberInput
              
              value={gramFrom}
              onChange={(e) => setGramFrom(e.target.value)}
              className="w-24"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-2xs">إلى (اختياري)</Label>
            <NumberInput
              
              value={gramTo}
              onChange={(e) => setGramTo(e.target.value)}
              className="w-24"
              placeholder="—"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-2xs">الصنف</Label>
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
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
          </div>
          <div className="relative min-w-[180px] flex-1 space-y-1.5">
            <Label className="text-2xs">بحث</Label>
            <Search className="text-muted-foreground absolute bottom-2.5 start-3 size-4" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="الرقم، المصدر، التاجر…"
              className="ps-9"
            />
          </div>
          <div className="text-muted-foreground pb-2 text-xs">
            القالب <span className="num">{formLength} × {formWidth}</span>
          </div>
        </div>

        <div className="scroll-slim -mx-6 max-h-[52vh] overflow-y-auto px-6">
          <DataState
            loading={isLoading}
            error={error}
            empty={enabled && rows.length === 0}
            emptyText="لا يوجد كرتون مطابق بعدد 2 أو أكثر"
            rows={6}
          >
            {!enabled ? (
              <div className="text-muted-foreground rounded-lg border border-dashed py-10 text-center text-sm">
                أدخل قياس القالب والغراماج أولاً
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-background sticky top-0 z-10">
                  <TableRow>
                    <TableHead className="num">الترتيب</TableHead>
                    <TableHead>الصنف</TableHead>
                    <TableHead className="num">الرقم</TableHead>
                    <TableHead className="num">غرام</TableHead>
                    <TableHead className="num">القياس</TableHead>
                    <TableHead className="num">العدد</TableHead>
                    <TableHead className="num">التفصيل</TableHead>
                    <TableHead className="num">% الهدر</TableHead>
                    <TableHead className="num">مقترح</TableHead>
                    <TableHead className="num">السعر</TableHead>
                    <TableHead>المصدر</TableHead>
                    <TableHead>المستودع</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r, i) => {
                    const chosen = chosenIds.includes(r.id);
                    const disabled = r.tafsel === 0 || chosen;
                    return (
                      <TableRow
                        key={r.id}
                        onDoubleClick={() => pick(r)}
                        onClick={() => setCursor(i)}
                        className={cn(
                          'cursor-pointer',
                          i === cursor && 'bg-primary/8',
                          disabled && 'opacity-45',
                        )}
                      >
                        <TableCell className="num text-xs">{r.displayOrder || '—'}</TableCell>
                        <TableCell className="max-w-[110px] truncate text-xs">
                          <span className="flex items-center gap-1">
                            {r.class.name}
                            {r.neverUsed && (
                              <Leaf
                                className="text-success size-3"
                                aria-label="لم يُستخدم من قبل"
                              />
                            )}
                          </span>
                        </TableCell>
                        <TableCell className="num text-xs">{r.code ?? '—'}</TableCell>
                        <TableCell className="num">{r.gramage}</TableCell>
                        <TableCell className="num whitespace-nowrap">
                          <span className="bg-accent/60 rounded px-1.5 py-0.5">
                            {r.length} × {r.width}
                          </span>
                        </TableCell>
                        <TableCell className="num">
                          <Num value={r.quantity} />
                        </TableCell>
                        <TableCell className="num font-semibold">
                          {r.tafsel === 0 ? (
                            <Badge variant="soft-destructive">0</Badge>
                          ) : (
                            r.tafsel
                          )}
                        </TableCell>
                        <TableCell className="num">
                          <Badge
                            variant={
                              r.wastePercent <= 10
                                ? 'soft-success'
                                : r.wastePercent <= 20
                                  ? 'soft-warning'
                                  : 'soft-destructive'
                            }
                          >
                            {r.wastePercent}%
                          </Badge>
                        </TableCell>
                        <TableCell className="num text-primary font-medium">
                          {r.tafsel > 0 ? <Num value={suggest(r.tafsel, r.quantity)} /> : '—'}
                        </TableCell>
                        <TableCell className="num text-xs">
                          <Num value={r.price} digits={2} />
                          <span className="text-muted-foreground ms-1 text-2xs">
                            {r.priceByWeight ? 'كغ' : 'لوح'}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-[90px] truncate text-xs">
                          {r.source ?? '—'}
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-[90px] truncate text-xs">
                          {r.stock.name}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </DataState>
        </div>

        <div className="flex items-center justify-between gap-3 border-t pt-3">
          <div className="text-muted-foreground text-xs">
            {rows.length > 0 && (
              <>
                <Num value={rows.length} /> لوح · التفصيل 0 يعني أن القالب لا يخرج من هذا اللوح
              </>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              إغلاق
            </Button>
            <Button onClick={() => rows[cursor] && pick(rows[cursor])} disabled={!rows[cursor]}>
              <Scissors className="size-4" />
              إضافة المحدَّد
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
