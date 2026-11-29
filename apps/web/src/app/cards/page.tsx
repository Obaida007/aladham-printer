'use client';

import * as React from 'react';
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, CircleDollarSign, Pencil, Plus, Truck } from 'lucide-react';
import type { CardKind } from '@printer/domain';
import { api, qs } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useDebounced } from '@/lib/hooks';
import { CARD_KINDS } from '@/lib/labels';
import { PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';

import { Card, CardContent } from '@/components/ui/card';
import { Skeleton, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/misc';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CardEditorDialog } from '@/components/card-editor/card-editor-dialog';
import { PricingDialog } from '@/components/card-dialogs/pricing-dialog';
import { DeliveriesDialog } from '@/components/card-dialogs/deliveries-dialog';
import { CardDialog } from '@/components/card-dialogs/card-dialog';
import { DataGrid } from '@/components/ui/data-grid';
import { cardsGridColumns } from '@/features/cards/grid-columns';
import { STATUS_LEGEND, type CardRow } from '@/features/cards/types';

const VIEWS = [
  { value: 'all', label: 'كل البطاقات' },
  { value: 'unpriced', label: 'غير المسعَّرة' },
  { value: 'late', label: 'المتأخرة' },
];

const KINDS: CardKind[] = ['ORDER', 'VARIOUS', 'BOOK', 'NSHRA'];

function CardsList() {
  const router = useRouter();
  const params = useSearchParams();
  const kind = params.get('kind') ?? 'all';
  const view = params.get('view') ?? 'all';
  const [q, setQ] = React.useState(params.get('q') ?? '');
  const debounced = useDebounced(q, 300);

  // النوافذ: ?new=KIND يأتي من الشريط الجانبي، والباقي من أزرار الصفوف
  const newKindParam = params.get('new');
  // بطاقة واحدة مفتوحة في النافذة، بوجه عرض أو تحرير
  const [card, setCard] = React.useState<{ id: string; mode: 'view' | 'edit' } | null>(null);
  const [pricingId, setPricingId] = React.useState<string | null>(null);
  const [deliveryId, setDeliveryId] = React.useState<string | null>(null);
  const [newOpen, setNewOpen] = React.useState(false);
  const [newOpenKind, setNewOpenKind] = React.useState<CardKind>('ORDER');

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === 'all' || value === '') next.delete(key);
    else next.set(key, value);
    router.replace(`/cards${next.toString() ? `?${next}` : ''}`, { scroll: false });
  };

  // فتح النافذة من الرابط ثم تنظيف المعامل حتى لا تعود بالرجوع للخلف.
  // القراءة من العنوان مباشرةً لأن useSearchParams يعود فارغاً في أول تصيير.
  React.useEffect(() => {
    const raw = newKindParam ?? new URLSearchParams(window.location.search).get('new');
    if (!raw || !KINDS.includes(raw as CardKind)) return;
    setNewOpenKind(raw as CardKind);
    setNewOpen(true);
    const rest = new URLSearchParams(window.location.search);
    rest.delete('new');
    router.replace(`/cards${rest.toString() ? `?${rest}` : ''}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newKindParam]);

  // ‎?card=<id> يأتي من المسارات القديمة /cards/<id> وفروعها
  const cardParam = params.get('card');
  React.useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const id = cardParam ?? search.get('card');
    if (!id) return;
    const mode = search.get('mode');
    if (mode === 'pricing') setPricingId(id);
    else if (mode === 'deliveries') setDeliveryId(id);
    else setCard({ id, mode: mode === 'edit' ? 'edit' : 'view' });
    search.delete('card');
    search.delete('mode');
    router.replace(`/cards${search.toString() ? `?${search}` : ''}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardParam]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['cards', kind, view, debounced],
    queryFn: () =>
      api.get<CardRow[]>(
        `/cards${qs({
          kind: kind === 'all' ? undefined : kind,
          view: view === 'all' ? undefined : view,
          q: debounced || undefined,
          take: 400,
        })}`,
      ),
  });

  const columns = React.useMemo(() => cardsGridColumns(), []);

  return (
    <>
      <PageHeader
        title={
          view === 'late'
            ? 'البطاقات المتأخرة'
            : view === 'unpriced'
              ? 'البطاقات غير المسعَّرة'
              : 'بطاقات العمل'
        }
        description="الأنواع الأربعة تتقاسم رقماً تسلسلياً واحداً — وهو هنا فريد بقيد في قاعدة البيانات."
      >
        {/* الأنواع الأربعة هنا، حيث يُنشَأ العمل — كانت مجموعةً كاملة في الشريط الجانبي */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>
              <Plus className="size-4" />
              بطاقة جديدة
              <ChevronDown className="size-3.5 opacity-70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>اختر نوع البطاقة</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {CARD_KINDS.map((k) => (
              <DropdownMenuItem
                key={k.value}
                onSelect={() => {
                  setNewOpenKind(k.value);
                  setNewOpen(true);
                }}
              >
                <span className="flex-1">{k.label}</span>
                <span className="text-muted-foreground text-2xs">{k.description}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </PageHeader>


      <DataGrid
        rows={data}
        columns={columns}
        rowKey={(c) => c.id}
        loading={isLoading}
        error={error}
        emptyText="لا توجد بطاقات مطابقة"
        unit="بطاقة"
        search={{
          placeholder: 'ابحث برقم البطاقة أو العمل أو الزبون…',
          value: q,
          onChange: setQ,
        }}
        toolbar={
          <>
            <Select value={kind} onValueChange={(v) => setParam('kind', v)}>
              <SelectTrigger className="w-[170px]">
                <SelectValue placeholder="النوع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الأنواع</SelectItem>
                {CARD_KINDS.map((k) => (
                  <SelectItem key={k.value} value={k.value}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={view} onValueChange={(v) => setParam('view', v)}>
              <SelectTrigger className="w-[170px]">
                <SelectValue placeholder="العرض" />
              </SelectTrigger>
              <SelectContent>
                {VIEWS.map((v) => (
                  <SelectItem key={v.value} value={v.value}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* مفتاح الألوان: الرقم التسلسلي مطليّ بحالة بطاقته */}
            <div className="text-muted-foreground ms-auto flex items-center gap-2 text-2xs">
              {STATUS_LEGEND.map((st) => (
                <span key={st.label} className="flex items-center gap-1">
                  <span className={cn('size-2.5 rounded-sm', st.className)} />
                  {st.label}
                </span>
              ))}
            </div>
          </>
        }
        onRowClick={(c) => setCard({ id: c.id, mode: 'view' })}
        actions={(c) => (
          <>
            <RowAction
              label="تعديل البطاقة"
              onClick={() => setCard({ id: c.id, mode: 'edit' })}
              icon={<Pencil className="size-3.5" />}
            />
            <RowAction
              label={c.isPriced ? 'التسعيرة' : 'تسعير'}
              onClick={() => setPricingId(c.id)}
              icon={<CircleDollarSign className="size-3.5" />}
            />
            <RowAction
              label="وصولات التسليم"
              onClick={() => setDeliveryId(c.id)}
              icon={<Truck className="size-3.5" />}
            />
          </>
        )}
      />

      <CardEditorDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        kind={newOpenKind}
        // البطاقة المحفوظة تُفتح للعرض فوق الجدول، لا بصفحة جديدة
        onSaved={(id) => setCard({ id, mode: 'view' })}
      />
      {card && (
        <CardDialog
          open
          onOpenChange={(v) => !v && setCard(null)}
          cardId={card.id}
          initialMode={card.mode}
        />
      )}
      {pricingId && (
        <PricingDialog open onOpenChange={(v) => !v && setPricingId(null)} cardId={pricingId} />
      )}
      {deliveryId && (
        <DeliveriesDialog
          open
          onOpenChange={(v) => !v && setDeliveryId(null)}
          cardId={deliveryId}
        />
      )}
    </>
  );
}

function RowAction({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" onClick={onClick} aria-label={label}>
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export default function CardsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <CardsList />
    </Suspense>
  );
}
