'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Calculator,
  CircleDollarSign,
  Pencil,
  Printer,
  Trash2,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { kindInfo } from '@/lib/labels';
import { DataState, Spinner } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { confirmDialog } from '@/components/ui/confirm';
import {
  Dialog,
  DialogBar,
  DialogBarFooter,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/misc';
import { CardEditor } from '@/components/card-editor/card-editor';
import { toForm, toLines } from '@/components/card-editor/from-card';
import {
  CalculatorDialog,
  type CalculatorSeed,
} from '@/features/calculator/calculator-dialog';
import { CardView, type CardDetail } from './card-view';
import { PricingDialog } from './pricing-dialog';
import { DeliveriesDialog } from './deliveries-dialog';

/**
 * نافذة البطاقة الواحدة — بوجهين في نافذة واحدة لا نافذتين:
 *
 *   عرض  →  «تعديل»  →  تحرير  →  حفظ أو إلغاء  →  عرض
 *
 * التصفّح لم يعد مبدأ البرنامج: البطاقة تُفتح فوق جدولها، فالعودة منها لا
 * تُعيد تحميل الجدول ولا تفقد البحث والفرز وموضع التمرير. وفصل العرض عن
 * التحرير يحمي البطاقة المحفوظة: لا تُلمَس حقولها إلا بضغطة «تعديل».
 */
export function CardDialog({
  open,
  onOpenChange,
  cardId,
  /** 'edit' يفتحها على نموذج التحرير مباشرةً */
  initialMode = 'view',
  onDeleted,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  cardId: string;
  initialMode?: 'view' | 'edit';
  onDeleted?: () => void;
}) {
  const qc = useQueryClient();
  const [mode, setMode] = React.useState<'view' | 'edit'>(initialMode);
  const [footerSlot, setFooterSlot] = React.useState<HTMLDivElement | null>(null);
  const [pricingOpen, setPricingOpen] = React.useState(false);
  const [deliveriesOpen, setDeliveriesOpen] = React.useState(false);
  /** القياسات التي تُفتح بها الحاسبة — null حين تكون مغلقة */
  const [calcSeed, setCalcSeed] = React.useState<CalculatorSeed | null>(null);
  /**
   * نموذج التحرير يضع هنا دالّةً تُعطي قياساته الحيّة، فزرّ الرأس يفتح
   * الحاسبة على ما يكتبه المستخدم الآن لا على ما حُفظ قبل قليل.
   */
  const editorSeed = React.useRef<(() => CalculatorSeed) | null>(null);

  // كل فتح جديد يبدأ من الوجه المطلوب
  React.useEffect(() => {
    if (open) setMode(initialMode);
  }, [open, initialMode]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['card', cardId],
    queryFn: () => api.get<CardDetail>(`/cards/${cardId}`),
    enabled: open,
  });

  const remove = useMutation({
    mutationFn: () => api.delete(`/cards/${cardId}`),
    onSuccess: () => {
      toast.success('حُذفت البطاقة وأُعيدت الألواح إلى المخزن');
      qc.invalidateQueries({ queryKey: ['cards'] });
      qc.invalidateQueries({ queryKey: ['sheets'] });
      onOpenChange(false);
      onDeleted?.();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : 'فشل الحذف'),
  });

  const editing = mode === 'edit';
  const info = data ? kindInfo(data.kind) : null;

  /**
   * قياسات البطاقة جاهزة للحاسبة: القالب والكبسات من البطاقة، واللوح من
   * السطر المطلوب — أو من أول سطر حين لا يُحدَّد سطر.
   */
  const seedFromCard = React.useCallback(
    (sheetId?: string): CalculatorSeed | null => {
      if (!data) return null;
      const line = sheetId ? data.lines.find((l) => l.sheetId === sheetId) : data.lines[0];
      return {
        formWidth: data.formWidth,
        formLength: data.formLength,
        sheetWidth: line?.width ?? null,
        sheetLength: line?.length ?? null,
        gramage: line?.gramage ?? data.gramage,
        kabsat: data.kabsat,
        source: `بطاقة ${data.serialNumber}${line ? ` · ${line.class.name}` : ''}`,
      };
    },
    [data],
  );

  /**
   * Alt + C داخل البطاقة يفتح الحاسبة بقياساتها لا فارغةً. يُلتقط في طور
   * الالتقاط ويُلغى الحدث، فلا يسبقه مستمع الهيكل العام إلى فتح حاسبة خالية.
   */
  React.useEffect(() => {
    // في وضع التحرير يلتقطه النموذج نفسه بقياساته الحيّة لا المحفوظة
    if (!open || !data || editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.code !== 'KeyC') return;
      e.preventDefault();
      e.stopPropagation();
      setCalcSeed(seedFromCard());
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, data, editing, seedFromCard]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          size="full"
          flush
          className="print:max-h-none print:border-0 print:shadow-none"
          // أثناء التحرير لا تُغلق النافذة بنقرة خارجها فيضيع ما كُتب
          onPointerDownOutside={(e) => editing && e.preventDefault()}
          onInteractOutside={(e) => editing && e.preventDefault()}
        >
          {/*
            الرأس يُطبع: فيه اسم العمل والزبون والرقم التسلسلي — وبه
            تُنادى البطاقة في المعمل. أزراره وحدها هي التي تُستثنى.
          */}
          <DialogBar className="print:pe-5">
            {editing && (
              <Button
                variant="ghost"
                size="icon-sm"
                className="no-print"
                aria-label="رجوع إلى العرض"
                onClick={() => setMode('view')}
              >
                <ArrowRight className="size-4" />
              </Button>
            )}
            <div className="min-w-0 flex-1">
              <DialogTitle className="flex items-center gap-2">
                <span className="truncate">{data ? data.workName : 'بطاقة'}</span>
                {info && (
                  <Badge variant="outline" className="shrink-0 text-2xs">
                    {info.label}
                  </Badge>
                )}
                {editing && (
                  <Badge variant="soft-warning" className="shrink-0 text-2xs">
                    وضع التعديل
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription className="mt-0.5 truncate text-xs">
                {data
                  ? `${data.customer.name}${data.customer.code ? ` / ${data.customer.code}` : ''}`
                  : 'جارٍ التحميل…'}
              </DialogDescription>
            </div>

            {/*
              الحاسبة في الرأس لا في التذييل: التذييل يخصّ وجه العرض وحده،
              ويملؤه نموذج التحرير بأزراره، فتختفي الحاسبة حيث يُحتاج إليها
              أكثر — أثناء كتابة القياسات.
            */}
            {data && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="no-print shrink-0"
                    aria-label="حساب التفصيل والهدر"
                    onClick={() =>
                      setCalcSeed((editing ? editorSeed.current?.() : null) ?? seedFromCard())
                    }
                  >
                    <Calculator className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  حساب التفصيل والهدر بقياسات هذه البطاقة
                  <kbd className="bg-foreground/15 ms-1.5 rounded px-1 py-0.5 font-mono text-2xs ltr">
                    Alt + C
                  </kbd>
                </TooltipContent>
              </Tooltip>
            )}

            {/* الرقم التسلسلي بارزاً في الرأس — به تُنادى البطاقة في المعمل */}
            {data && (
              <div className="border-primary/30 bg-primary/8 shrink-0 rounded-lg border px-3 py-1.5 text-center">
                <div className="text-muted-foreground text-2xs leading-none">
                  الرقم التسلسلي
                </div>
                <div className="num text-primary mt-1 text-lg leading-none font-bold">
                  {data.serialNumber}
                </div>
              </div>
            )}
          </DialogBar>

          <DialogBody className="print:overflow-visible">
            <DataState loading={isLoading} error={error} rows={6}>
              {data &&
                (editing ? (
                  <CardEditor
                    key={`edit-${data.id}`}
                    embedded
                    footerSlot={footerSlot}
                    seedRef={editorSeed}
                    cardId={data.id}
                    initialKind={data.kind}
                    initialForm={toForm(data)}
                    initialLines={toLines(data)}
                    // الحفظ يُرجع النافذة إلى وجه العرض بالبيانات الجديدة
                    onSaved={() => setMode('view')}
                    onCancel={() => setMode('view')}
                  />
                ) : (
                  <CardView
                    data={data}
                    onManageDeliveries={() => setDeliveriesOpen(true)}
                    onCalculate={(sheetId) => setCalcSeed(seedFromCard(sheetId))}
                  />
                ))}
            </DataState>
          </DialogBody>

          {/* التحرير يملأ هذا التذييل بأزراره؛ العرض يملؤه بأزراره هو */}
          <DialogBarFooter ref={setFooterSlot} className="no-print">
            {!editing && data && (
              <>
                <Button
                  variant="outline"
                  className="text-destructive me-auto"
                  onClick={async () => {
                    const ok = await confirmDialog({
                      title: `حذف البطاقة رقم ${data.serialNumber}؟`,
                      description:
                        'تُحذف البطاقة نهائياً وتُعاد كل الألواح المسحوبة إلى المخزن. لا يمكن التراجع.',
                      okText: 'حذف البطاقة',
                      destructive: true,
                    });
                    if (ok) remove.mutate();
                  }}
                  disabled={remove.isPending}
                >
                  {remove.isPending ? <Spinner /> : <Trash2 className="size-4" />}
                  حذف
                </Button>
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="size-4" />
                  طباعة
                </Button>
                <Button variant="outline" onClick={() => setDeliveriesOpen(true)}>
                  <Truck className="size-4" />
                  التسليم
                </Button>
                <Button variant="outline" onClick={() => setPricingOpen(true)}>
                  <CircleDollarSign className="size-4" />
                  {data.isPriced ? 'التسعيرة' : 'تسعير'}
                </Button>
                <Button onClick={() => setMode('edit')}>
                  <Pencil className="size-4" />
                  تعديل
                </Button>
              </>
            )}
          </DialogBarFooter>
        </DialogContent>
      </Dialog>

      {pricingOpen && (
        <PricingDialog open onOpenChange={setPricingOpen} cardId={cardId} />
      )}
      {deliveriesOpen && (
        <DeliveriesDialog open onOpenChange={setDeliveriesOpen} cardId={cardId} />
      )}
      {calcSeed && (
        <CalculatorDialog
          open
          onOpenChange={(v) => !v && setCalcSeed(null)}
          seed={calcSeed}
        />
      )}
    </>
  );
}
