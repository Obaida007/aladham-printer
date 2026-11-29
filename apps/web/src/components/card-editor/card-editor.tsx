'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Info,
  Plus,
  Save,
  Scale,
  Trash2,
} from 'lucide-react';
import { parseColorCount, type CardKind } from '@printer/domain';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';
import { CARD_KINDS, FACE_OPTIONS, kindInfo } from '@/lib/labels';
import { DataState, Field, Num, PageHeader, Spinner } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { NumberInput } from '@/components/ui/number-input';
import { Combobox } from '@/components/ui/combobox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Switch, Textarea } from '@/components/ui/misc';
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
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Col, FormColItem, FormSection } from '@/components/ui/form';
import {
  CalculatorDialog,
  type CalculatorSeed,
} from '@/features/calculator/calculator-dialog';
import { SheetPicker } from './sheet-picker';
import {
  emptyForm,
  useCardCalc,
  type CardFormState,
  type CardLine,
  type SheetCandidate,
} from './use-card-form';

type Customer = { id: number; name: string; code: string | null };
type Work = {
  id: string;
  name: string;
  uv: number;
  lam: number;
  mat: number;
  bals: boolean;
  customerId: number;
  template: {
    id: number;
    width: number;
    length: number;
    repeat: number;
    gramage: number;
    measure: string;
    templateNumber: string;
  };
};

export function CardEditor({
  initialKind,
  cardId,
  initialForm,
  initialLines,
  embedded = false,
  footerSlot,
  seedRef,
  onKindChange,
  onSaved,
  onCancel,
}: {
  initialKind: CardKind;
  /** عند التعديل */
  cardId?: string;
  initialForm?: CardFormState;
  initialLines?: CardLine[];
  /** داخل نافذة: لا رأس صفحة، والأزرار تُرسَل إلى تذييل النافذة */
  embedded?: boolean;
  /** عنصر تذييل النافذة الذي تُرسَم فيه أزرار الحفظ والإلغاء */
  footerSlot?: HTMLElement | null;
  /** يُملأ بدالّة تعطي قياسات النموذج الحيّة، ليفتح زرّ الرأس الحاسبة عليها */
  seedRef?: React.MutableRefObject<(() => CalculatorSeed) | null>;
  onKindChange?: (kind: CardKind) => void;
  onSaved?: (id: string) => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const [form, setForm] = React.useState<CardFormState>(
    () => initialForm ?? emptyForm(initialKind),
  );
  const [lines, setLines] = React.useState<CardLine[]>(() => initialLines ?? []);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  /** قياسات تُفتح بها حاسبة التفصيل — null حين تكون مغلقة */
  const [calcSeed, setCalcSeed] = React.useState<CalculatorSeed | null>(null);

  const calc = useCardCalc(form, lines);

  /**
   * القياسات الحيّة من النموذج — لا من البطاقة المحفوظة، إذ الغرض هنا أن
   * يُسأل عن القياس الذي يكتبه المستخدم الآن قبل أن يحفظه.
   */
  const seedFromForm = React.useCallback((): CalculatorSeed => {
    const first = calc.lines[0];
    return {
      formWidth: calc.fw,
      formLength: calc.fl,
      sheetWidth: first?.width ?? null,
      sheetLength: first?.length ?? null,
      gramage: first?.gramage ?? calc.gramage,
      kabsat: calc.kabsat,
      source: first ? `${first.className} · ${first.length} × ${first.width}` : 'قالب البطاقة',
    };
  }, [calc]);

  /** تسليم القياسات الحيّة إلى النافذة الحاضنة، ليستعملها زرّ الحاسبة في رأسها */
  React.useEffect(() => {
    if (!seedRef) return;
    seedRef.current = seedFromForm;
    return () => {
      seedRef.current = null;
    };
  }, [seedRef, seedFromForm]);

  /** Alt + C داخل نموذج التحرير يفتح الحاسبة على ما كُتب الآن */
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.code !== 'KeyC') return;
      e.preventDefault();
      e.stopPropagation();
      setCalcSeed(seedFromForm());
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [seedFromForm]);
  const kind = form.kind;
  const info = kindInfo(kind);
  const isOrder = kind === 'ORDER';
  const isBook = kind === 'BOOK';
  const isNshra = kind === 'NSHRA';

  const set = <K extends keyof CardFormState>(key: K, value: CardFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get<Customer[]>('/customers'),
  });
  const { data: works } = useQuery({
    queryKey: ['works'],
    queryFn: () => api.get<Work[]>('/works'),
    enabled: isOrder,
  });
  const { data: nextSerial } = useQuery({
    queryKey: ['next-serial'],
    queryFn: () => api.get<{ serialNumber: number }>('/cards/next-serial'),
    enabled: !cardId,
  });

  // خيارات القوائم الطويلة: البحث فيها عربي الطابع (منقول من «السهل ويب»)
  const customerOptions = React.useMemo(
    () =>
      (customers ?? []).map((c) => ({
        value: String(c.id),
        label: c.name,
        code: c.code,
      })),
    [customers],
  );

  const workOptions = React.useMemo(
    () =>
      (works ?? []).map((w) => ({
        value: w.id,
        label: w.name,
        hint: w.template.measure,
        code: w.template.templateNumber,
      })),
    [works],
  );

  /** اختيار العمل يملأ القالب والقياس والتكرار والمعالجات — كما في الأصل */
  const chooseWork = (workId: string) => {
    const w = works?.find((x) => x.id === workId);
    if (!w) return set('workId', workId);
    setForm((f) => ({
      ...f,
      workId,
      workName: `${w.name}  *${w.template.measure}`,
      formWidth: String(w.template.width),
      formLength: String(w.template.length),
      repeat: String(w.template.repeat),
      gramage: String(w.template.gramage),
      templateNumber: w.template.templateNumber,
      customerId: String(w.customerId),
      uv: w.uv,
      lam: w.lam,
      mat: w.mat,
      bals: w.bals,
    }));
  };

  const addLine = (sheet: SheetCandidate, quantity: number) => {
    setLines((prev) => [
      ...prev,
      {
        sheetId: sheet.id,
        code: sheet.code,
        gramage: sheet.gramage,
        width: sheet.width,
        length: sheet.length,
        source: sheet.source,
        className: sheet.class.name,
        displayOrder: sheet.displayOrder,
        available: sheet.quantity,
        quantity,
        salePrice: 0,
        priceByWeight: sheet.priceByWeight,
      },
    ]);
  };

  const removeLine = (sheetId: string) =>
    setLines((prev) => prev.filter((l) => l.sheetId !== sheetId));

  const setQuantity = (sheetId: string, quantity: number) =>
    setLines((prev) =>
      prev.map((l) => (l.sheetId === sheetId ? { ...l, quantity: Math.max(0, quantity) } : l)),
    );

  const payload = (acceptImbalance: boolean) => ({
    kind,
    customerId: Number(form.customerId),
    workId: isOrder ? form.workId : undefined,
    workName: isOrder ? undefined : form.workName,
    formWidth: Number(form.formWidth),
    formLength: Number(form.formLength),
    repeat: Number(form.repeat),
    gramage: Number(form.gramage),
    templateNumber: form.templateNumber || undefined,
    amount: calc.amount,
    kabsat: calc.kabsat,
    takem: isBook ? Number(form.takem) || undefined : undefined,
    takemNum: isBook ? Number(form.takemNum) || undefined : undefined,
    tarkem: form.tarkem || undefined,
    color1: form.color1,
    color2: form.color2,
    color3: form.color3,
    uv: form.uv,
    lam: form.lam,
    mat: form.mat,
    tebo: form.tebo,
    brezo: form.brezo,
    bals: form.bals,
    sorm: form.sorm,
    sormNum: form.sormNum || undefined,
    gto: form.gto,
    gtoNum: form.gtoNum || undefined,
    note: form.note,
    receivedDay: form.receivedDay,
    finishedDay: form.finishedDay,
    isPrepare: form.isPrepare,
    sheets: lines.map((l) => ({
      sheetId: l.sheetId,
      quantity: l.quantity,
      salePrice: l.salePrice,
    })),
    acceptImbalance,
  });

  const save = useMutation({
    mutationFn: async (acceptImbalance: boolean) => {
      const body = payload(acceptImbalance);
      return cardId
        ? api.patch<{ id: string }>(`/cards/${cardId}`, body)
        : api.post<{ id: string; serialNumber: number }>('/cards', body);
    },
    onSuccess: (res) => {
      toast.success(cardId ? 'تم تحديث البطاقة' : 'تمت عملية الحفظ بنجاح');
      const id = cardId ?? res.id;
      // الحفظ يغيّر المخزون والبطاقات والتسلسل التالي معاً
      qc.invalidateQueries({ queryKey: ['cards'] });
      qc.invalidateQueries({ queryKey: ['card', id] });
      qc.invalidateQueries({ queryKey: ['sheets'] });
      qc.invalidateQueries({ queryKey: ['next-serial'] });
      if (onSaved) onSaved(id);
      else router.push(`/cards?card=${id}`);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.isImbalanced) {
        toast.warning(err.message, {
          description: 'يمكن الحفظ مع إضافة ملاحظة «العدد لا يساوي العدد المطلوب».',
          action: { label: 'احفظ على أي حال', onClick: () => save.mutate(true) },
          duration: 10000,
        });
        return;
      }
      toast.error(err instanceof Error ? err.message : 'فشل الحفظ');
    },
  });

  // تحقّق قبل الحفظ، بنفس رسائل البرنامج الأصلي
  const problems: string[] = [];
  if (!form.customerId) problems.push('الرجاء قم باختيار الزبون');
  if (isOrder && !form.workId) problems.push('الرجاء قم باختيار العمل من القائمة');
  if (!isOrder && !form.workName.trim()) problems.push('الرجاء قم بإدخال اسم العمل');
  if (!(calc.fw > 0) || !(calc.fl > 0)) problems.push('الرجاء قم بإدخال القياس على شكل رقم');
  if (!(calc.repeat > 0)) problems.push('الرجاء قم بإدخال التكرار');
  if (!(calc.gramage > 0)) problems.push('الرجاء قم بإدخال الغراماج على شكل رقم');
  if (calc.amount <= 0) problems.push('تأكد من ادخال الكمية المطلوبة');
  if (lines.length === 0) problems.push('أضف لوح كرتون واحداً على الأقل');
  if (lines.some((l) => l.quantity <= 0)) problems.push('عدد الألواح في كل سطر يجب أن يكون أكبر من صفر');
  const overdraw = calc.lines.find((l) => l.quantity > l.available);
  if (overdraw)
    problems.push(
      `العدد المطلوب من اللوح ${overdraw.code ?? overdraw.sheetId} أكبر من المتوفر (${overdraw.available})`,
    );
  const sameDay = form.finishedDay === new Date().toISOString().slice(0, 10);

  /**
   * الحقول الفارغة لا تُصبغ بالأحمر لحظة فتح النموذج: بطاقة جديدة كلها فارغة
   * بطبيعتها، فإظهار الخطأ قبل أن يكتب المستخدم حرفاً إنذار بلا معنى. تظهر
   * العلامات بعد أول محاولة حفظ، أو فوراً عند التعديل لأن الحقل كان ممتلئاً.
   */
  const [showErrors, setShowErrors] = React.useState(Boolean(cardId));
  const invalid = (condition: boolean) => (showErrors && condition ? true : undefined);

  const trySave = () => {
    setShowErrors(true);
    if (problems.length === 0) save.mutate(false);
  };

  const colorWarnings = [form.color1, form.color2, form.color3]
    .map((c, i) => (c.trim() && parseColorCount(c) === null ? i + 1 : 0))
    .filter(Boolean);

  const actions = (
    <>
      {/* توازن الكبسات أولاً: هو ما يمنع الحفظ أو يسمح به */}
      <BalanceStrip calc={calc} isNshra={isNshra} />

      {showErrors && problems.length > 0 && (
        <span className="text-warning flex items-center gap-1.5 text-xs">
          <Info className="size-3.5 shrink-0" />
          {problems.length === 1 ? problems[0] : `${problems.length} عوائق`}
        </span>
      )}
      {onCancel && (
        <Button variant="outline" onClick={onCancel} disabled={save.isPending}>
          إلغاء
        </Button>
      )}
      <Button
        onClick={trySave}
        disabled={save.isPending}
      >
        {save.isPending ? <Spinner /> : <Save className="size-4" />}
        {cardId ? 'تحديث البطاقة' : 'حفظ البطاقة'}
      </Button>
    </>
  );

  return (
    <>
      {!embedded && (
        <PageHeader
          eyebrow={cardId ? 'تعديل البطاقة' : 'بطاقة جديدة'}
          title={info.label}
          description={info.description}
        >
          {!cardId && nextSerial && (
            <Badge variant="outline" className="num h-9 px-3 text-sm">
              الرقم التسلسلي {nextSerial.serialNumber}
            </Badge>
          )}
          <Button
            onClick={trySave}
            disabled={save.isPending}
          >
            {save.isPending ? <Spinner /> : <Save className="size-4" />}
            {cardId ? 'تحديث البطاقة' : 'حفظ البطاقة'}
          </Button>
        </PageHeader>
      )}

      {/* خارج النافذة لا تذييل ثابت، فيبقى شريط التوازن فوق النموذج */}
      {!embedded && <BalanceBar calc={calc} isNshra={isNshra} />}

      {/*
        النموذج عمود واحد بشبكة ٢٤ عموداً (نمط «السهل ويب»):
        الحقول تُقرأ سطراً سطراً من اليمين لليسار بلا عمود جانبي ضيّق،
        وكل حقل يأخذ عرضه بقدر ما يحتاج لا بقدر ما يسمح به الصندوق.
      */}
      <div className="space-y-7">
        <FormSection title="تعريف البطاقة" description={info.formula}>
          {!cardId && (
            <FormColItem label="نوع البطاقة" md={6}>
              <Select
                value={kind}
                onValueChange={(v) => {
                  const next = v as CardKind;
                  setForm((f) => ({
                    ...emptyForm(next),
                    customerId: f.customerId,
                    receivedDay: f.receivedDay,
                    finishedDay: f.finishedDay,
                  }));
                  setLines([]);
                  onKindChange?.(next);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CARD_KINDS.map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormColItem>
          )}

          {isOrder ? (
            <FormColItem
              label="العمل"
              required
              md={cardId ? 14 : 10}
              hint="اختياره يملأ القياس والتكرار والغراماج والمعالجات من قالبه"
            >
              <Combobox
                options={workOptions}
                value={form.workId}
                onValueChange={chooseWork}
                placeholder="اختر العمل…"
                searchPlaceholder="اسم العمل أو القياس أو رقم القالب…"
                emptyText="لا عمل مطابق"
                aria-invalid={invalid(!form.workId)}
              />
            </FormColItem>
          ) : (
            <FormColItem label="اسم العمل" required md={cardId ? 14 : 10}>
              <Input
                value={form.workName}
                onChange={(e) => set('workName', e.target.value)}
                placeholder="وصف العمل…"
                aria-invalid={invalid(!form.workName.trim())}
              />
            </FormColItem>
          )}

          <FormColItem label="الزبون" required md={8}>
            <Combobox
              options={customerOptions}
              value={form.customerId}
              onValueChange={(v) => set('customerId', v)}
              placeholder="اختر الزبون…"
              searchPlaceholder="الاسم أو رقم الزبون…"
              emptyText="لا زبون مطابق"
              aria-invalid={invalid(!form.customerId)}
            />
          </FormColItem>

          <FormColItem label="تاريخ الاستلام" md={6}>
            <DatePicker
              value={form.receivedDay}
              onChange={(v) => set('receivedDay', v)}
            />
          </FormColItem>

          <FormColItem
            label="تاريخ التسليم"
            md={6}
            hint={sameDay ? '⚠ يساوي تاريخ اليوم' : undefined}
          >
            <DatePicker
              value={form.finishedDay}
              onChange={(v) => set('finishedDay', v)}
              aria-invalid={sameDay}
            />
          </FormColItem>

          <FormColItem label="الترقيم" md={6}>
            <Input value={form.tarkem} onChange={(e) => set('tarkem', e.target.value)} />
          </FormColItem>

          <FormColItem label="مبدئي" md={6} hint="بطاقة تحت الدراسة لم تُعتمد بعد">
            <label className="border-input bg-background flex h-9 items-center justify-between gap-2 rounded-md border px-3 text-sm">
              <span className="text-muted-foreground">بطاقة مبدئية</span>
              <Switch checked={form.isPrepare} onCheckedChange={(v) => set('isPrepare', v)} />
            </label>
          </FormColItem>
        </FormSection>

        <FormSection
          title="القياس والكمية"
          description={isOrder ? 'القياس والتكرار من القالب — لا يُعدَّلان هنا' : undefined}
        >
          <FormColItem label="الطول (سم)" required md={4}>
            <NumberInput
              value={form.formLength}
              onChange={(e) => set('formLength', e.target.value)}
              disabled={isOrder}
              aria-invalid={invalid(!(calc.fl > 0))}
            />
          </FormColItem>

          <FormColItem label="العرض (سم)" required md={4}>
            <NumberInput
              value={form.formWidth}
              onChange={(e) => set('formWidth', e.target.value)}
              disabled={isOrder}
              aria-invalid={invalid(!(calc.fw > 0))}
            />
          </FormColItem>

          <FormColItem label="التكرار" required md={4} hint="قطع على اللوح">
            <NumberInput
              value={form.repeat}
              onChange={(e) => set('repeat', e.target.value)}
              disabled={isOrder}
              aria-invalid={invalid(!(calc.repeat > 0))}
            />
          </FormColItem>

          <FormColItem label="الغراماج" required md={4} hint="غ/م²">
            <NumberInput
              value={form.gramage}
              onChange={(e) => set('gramage', e.target.value)}
              aria-invalid={invalid(!(calc.gramage > 0))}
            />
          </FormColItem>

          <FormColItem label="الكمية المطلوبة" required md={4}>
            <NumberInput
              value={form.amount}
              onChange={(e) => set('amount', e.target.value)}
              aria-invalid={invalid(calc.amount <= 0)}
            />
          </FormColItem>

          <FormColItem
            label={isNshra ? 'عدد الأطباق' : 'عدد الكبسات'}
            md={4}
            hint={
              form.kabsatManual
                ? 'مُدخَل يدوياً'
                : `${calc.amount || 0} ÷ ${calc.repeat || '—'}${
                    isBook && form.takem ? ` × ${form.takem}` : ''
                  } + ${info.allowance}`
            }
            action={
              form.kabsatManual ? (
                <button
                  type="button"
                  className="text-primary text-2xs underline"
                  onClick={() => setForm((f) => ({ ...f, kabsatManual: false }))}
                >
                  إعادة الحساب
                </button>
              ) : undefined
            }
          >
            <NumberInput
              value={form.kabsatManual ? form.kabsat : String(calc.autoKabsat)}
              onChange={(e) => setForm((f) => ({ ...f, kabsat: e.target.value, kabsatManual: true }))}
            />
          </FormColItem>

          {isBook && (
            <>
              <FormColItem label="التقاطيع" md={4}>
                <NumberInput value={form.takem} onChange={(e) => set('takem', e.target.value)} />
              </FormColItem>
              <FormColItem
                label="عدد التقاطيع"
                md={4}
                hint="الدفاتر وحدها تضرب الكمية في التقاطيع"
              >
                <NumberInput
                  value={form.takemNum}
                  onChange={(e) => set('takemNum', e.target.value)}
                />
              </FormColItem>
            </>
          )}
        </FormSection>

        <FormSection
          title="الألوان والمعالجات"
          description="أول حرف في حقل اللون هو عدد الألوان، والباقي وصف حرّ للأحبار"
        >
          {[1, 2, 3].map((i) => {
            const key = `color${i}` as 'color1' | 'color2' | 'color3';
            const value = form[key];
            const count = parseColorCount(value);
            const bad = value.trim() !== '' && count === null;
            return (
              <FormColItem
                key={key}
                label={`اللون ${i}`}
                md={8}
                error={bad ? 'لا يبدأ برقم — لن تُحسب الألوان في التسعير' : undefined}
                action={
                  value.trim() && !bad ? (
                    <Badge variant="soft-primary" className="text-2xs">
                      {count} ألوان
                    </Badge>
                  ) : undefined
                }
              >
                <Input
                  value={value}
                  onChange={(e) => set(key, e.target.value)}
                  placeholder={i === 1 ? 'مثال: 4 فرز' : '—'}
                  aria-invalid={bad}
                />
              </FormColItem>
            );
          })}

          {(
            [
              ['uv', 'UV'],
              ['mat', 'مت'],
              ['lam', 'لميع'],
            ] as const
          ).map(([key, label]) => (
            <FormColItem key={key} label={label} md={4} hint="«وجهين» يضاعف السعر">
              <Select value={String(form[key])} onValueChange={(v) => set(key, Number(v))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FACE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={String(o.value)}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormColItem>
          ))}

          <FormColItem label="معالجات أخرى" md={12}>
            <div className="border-input bg-background flex h-9 items-center justify-between gap-4 rounded-md border px-3">
              {(
                [
                  ['tebo', 'طبو'],
                  ['brezo', 'بريزو'],
                  ['bals', 'بلص'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <Switch checked={form[key]} onCheckedChange={(v) => set(key, v)} />
                  <span className="text-muted-foreground">{label}</span>
                </label>
              ))}
            </div>
          </FormColItem>

          <FormColItem
            label="سورم"
            md={6}
            action={<Switch checked={form.sorm} onCheckedChange={(v) => set('sorm', v)} />}
          >
            <Input
              value={form.sormNum}
              onChange={(e) => set('sormNum', e.target.value)}
              disabled={!form.sorm}
              placeholder="العدد"
            />
          </FormColItem>

          <FormColItem
            label="جيتو"
            md={6}
            action={<Switch checked={form.gto} onCheckedChange={(v) => set('gto', v)} />}
          >
            <Input
              value={form.gtoNum}
              onChange={(e) => set('gtoNum', e.target.value)}
              disabled={!form.gto}
              placeholder="العدد"
            />
          </FormColItem>
        </FormSection>

        <FormSection
          title="ألواح الكرتون"
          description="التفصيل والهدر يُحسبان لكل سطر من قياس القالب وقياس اللوح"
          action={
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCalcSeed(seedFromForm())}
                disabled={!(calc.fw > 0) || !(calc.fl > 0)}
                title="Alt + C"
              >
                <Calculator className="size-4" />
                الحاسبة
              </Button>
              <Button
                size="sm"
                variant="kraft"
                onClick={() => setPickerOpen(true)}
                disabled={!(calc.fw > 0) || !(calc.fl > 0) || !(calc.gramage > 0)}
              >
                <Plus className="size-4" />
                كرتون جديد
              </Button>
            </div>
          }
        >
          <Col span={24}>
            <div className="overflow-hidden rounded-lg border">
              <DataState empty={lines.length === 0} emptyText="لم يُختَر أي لوح بعد">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="num">الترتيب</TableHead>
                      <TableHead>الصنف</TableHead>
                      <TableHead className="num">الرقم</TableHead>
                      <TableHead className="num">غرام</TableHead>
                      <TableHead className="num">القياس</TableHead>
                      <TableHead className="num">التفصيل</TableHead>
                      <TableHead className="num">% الهدر</TableHead>
                      <TableHead className="num w-[110px]">العدد</TableHead>
                      <TableHead className="num">المتوفر</TableHead>
                      <TableHead className="num">كبسات</TableHead>
                      {isNshra && <TableHead className="num">أطباق</TableHead>}
                      <TableHead className="num">الوزن</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {calc.lines.map((l) => (
                      <TableRow key={l.sheetId}>
                        <TableCell className="num text-xs">{l.displayOrder || '—'}</TableCell>
                        <TableCell className="max-w-[110px] truncate text-xs">
                          {l.className}
                        </TableCell>
                        <TableCell className="num text-xs">{l.code ?? '—'}</TableCell>
                        <TableCell className="num">{l.gramage}</TableCell>
                        <TableCell className="num whitespace-nowrap">
                          {l.length} × {l.width}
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
                          <NumberInput
                            value={l.quantity}
                            onChange={(e) => setQuantity(l.sheetId, Number(e.target.value))}
                            className="h-8 w-[90px]"
                            aria-invalid={l.quantity > l.available || l.quantity <= 0}
                          />
                        </TableCell>
                        <TableCell
                          className={cn(
                            'num text-xs',
                            l.quantity > l.available && 'text-destructive font-semibold',
                          )}
                        >
                          <Num value={l.available} />
                        </TableCell>
                        <TableCell className="num text-primary font-medium">
                          <Num value={l.coveredKabsat} />
                        </TableCell>
                        {isNshra && (
                          <TableCell className="num text-xs">
                            <Num value={l.atbak} />
                          </TableCell>
                        )}
                        <TableCell className="num text-xs">
                          <Num value={l.weightKg} digits={2} />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-0.5">
                            {/*
                              الحاسبة عند السطر نفسه: أثناء اختيار الألواح
                              يُسأل «هل من قصّ أوفر لهذا اللوح؟» قبل تثبيته،
                              لا بعد حفظ البطاقة.
                            */}
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`حساب تفصيل ${l.length} × ${l.width}`}
                              onClick={() =>
                                setCalcSeed({
                                  formWidth: calc.fw,
                                  formLength: calc.fl,
                                  sheetWidth: l.width,
                                  sheetLength: l.length,
                                  gramage: l.gramage,
                                  kabsat: calc.kabsat,
                                  source: `${l.className} · ${l.length} × ${l.width}`,
                                })
                              }
                            >
                              <Calculator className="size-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive"
                              onClick={() => removeLine(l.sheetId)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={9} className="text-xs font-medium">
                        المجموع
                      </TableCell>
                      <TableCell className="num font-semibold">
                        <Num value={calc.balance.covered} />
                      </TableCell>
                      {isNshra && <TableCell />}
                      <TableCell className="num font-semibold">
                        <Num value={calc.weights.drawn} digits={2} />
                      </TableCell>
                      <TableCell />
                    </TableRow>
                  </TableFooter>
                </Table>
              </DataState>
            </div>
          </Col>

          {/* توازن الأوزان — أربعة أرقام في سطر واحد تحت الجدول */}
          <Col span={24}>
            <div className="bg-muted/30 grid gap-4 rounded-lg border p-4 sm:grid-cols-4">
              <Field label="الوزن المطلوب" hint="القالب × الغراماج × الكبسات">
                <Num value={calc.weights.required} digits={2} /> كغ
              </Field>
              <Field label="الوزن المسحوب" hint="الألواح × الغراماج × العدد">
                <Num value={calc.weights.drawn} digits={2} /> كغ
              </Field>
              <Field label="الوزن الصافي" hint="سالب ⇐ تمّت تغطية الحاجة">
                <span className={calc.weights.net < 0 ? 'text-success' : undefined}>
                  <Num value={calc.weights.net} digits={2} /> كغ
                </span>
              </Field>
              <Field label="الهدر المستخلص" hint="1 − المطلوب ÷ المسحوب">
                <span className="inline-flex items-center gap-1">
                  <Scale className="size-3.5 opacity-60" />
                  <Num value={calc.weights.wastePercent} digits={2} /> %
                </span>
              </Field>
            </div>
          </Col>
        </FormSection>

        <FormSection title="ملاحظات">
          <FormColItem label="ملاحظات تُطبع على البطاقة" md={24} sm={24}>
            <Textarea
              value={form.note}
              onChange={(e) => set('note', e.target.value)}
              rows={3}
              placeholder="ملاحظات تُطبع على البطاقة…"
            />
          </FormColItem>

          {showErrors && problems.length > 0 && (
            <Col span={24}>
              <div className="border-warning/40 bg-warning/10 rounded-lg border p-4">
                <div className="text-warning flex items-center gap-2 text-sm font-medium">
                  <Info className="size-4" />
                  قبل الحفظ
                </div>
                <ul className="text-muted-foreground mt-2 list-inside list-disc space-y-1 text-xs">
                  {problems.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </Col>
          )}
        </FormSection>
      </div>

      {/* الأزرار تسكن تذييل النافذة الثابت لا ذيل المحتوى المتمرّر */}
      {embedded && footerSlot && createPortal(actions, footerSlot)}

      <SheetPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        formWidth={calc.fw}
        formLength={calc.fl}
        gramage={calc.gramage}
        chosenIds={lines.map((l) => l.sheetId)}
        suggest={calc.suggest}
        onPick={addLine}
      />

      {calcSeed && (
        <CalculatorDialog open onOpenChange={(v) => !v && setCalcSeed(null)} seed={calcSeed} />
      )}
    </>
  );
}


/**
 * توازن الكبسات مضغوطاً في سطر واحد — يسكن تذييل النافذة الثابت.
 *
 * كان الشريط الكامل فوق النموذج فيغيب عن العين أول ما تُمرّر الصفحة، وهو
 * أهمّ رقم في الشاشة: لا تُحفظ البطاقة ما لم يصل «الباقي» إلى صفر. في
 * التذييل يبقى تحت البصر وأنت تضيف الألواح وتعدّل أعدادها.
 */
function BalanceStrip({
  calc,
  isNshra,
}: {
  calc: ReturnType<typeof useCardCalc>;
  isNshra: boolean;
}) {
  const { kabsat, balance } = calc;
  const pct = kabsat > 0 ? Math.min(100, (balance.covered / kabsat) * 100) : 0;
  const exact = balance.remaining === 0;

  return (
    <div className="me-auto flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
      <div className="flex items-baseline gap-1.5 text-xs">
        <span className="text-muted-foreground">{isNshra ? 'الأطباق' : 'الكبسات'}</span>
        <span className="num font-semibold">
          <Num value={kabsat} />
        </span>
      </div>

      <div className="flex items-baseline gap-1.5 text-xs">
        <span className="text-muted-foreground">المغطّاة</span>
        <span className="num text-primary font-semibold">
          <Num value={balance.covered} />
        </span>
      </div>

      <div className="flex items-baseline gap-1.5 text-xs">
        <span className="text-muted-foreground">الباقي</span>
        <span
          className={cn(
            'num text-sm font-bold',
            exact ? 'text-success' : balance.balanced ? 'text-warning' : 'text-destructive',
          )}
        >
          <Num value={balance.remaining} />
        </span>
      </div>

      {/* شريط التغطية: يمتلئ حين تصل الألواح إلى الكبسات المطلوبة */}
      <div className="bg-muted h-1.5 w-24 overflow-hidden rounded-full">
        <div
          className={cn(
            'h-full transition-all',
            exact ? 'bg-success' : balance.balanced ? 'bg-warning' : 'bg-primary',
          )}
          style={{ width: `${pct}%` }}
        />
      </div>

      {exact ? (
        <Badge variant="soft-success" className="gap-1">
          <CheckCircle2 className="size-3" />
          متوازنة
        </Badge>
      ) : balance.balanced ? (
        <Badge variant="soft-warning">داخل السماحية ±10</Badge>
      ) : (
        <Badge variant="soft-destructive" className="gap-1">
          <AlertTriangle className="size-3" />
          غير متوازنة
        </Badge>
      )}
    </div>
  );
}

/** شريط التوازن الكامل — يُستعمل خارج النافذة (الصفحة المستقلة) */
function BalanceBar({
  calc,
  isNshra,
}: {
  calc: ReturnType<typeof useCardCalc>;
  isNshra: boolean;
}) {
  const { kabsat, balance } = calc;
  const pct = kabsat > 0 ? Math.min(100, (balance.covered / kabsat) * 100) : 0;
  const exact = balance.remaining === 0;

  return (
    <Card className="mb-5 gap-0 py-4">
      <CardContent className="px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-6">
            <div>
              <div className="text-muted-foreground text-2xs">
                {isNshra ? 'الكبسات المطلوبة' : 'الكبسات المطلوبة'}
              </div>
              <div className="stat-value">
                <Num value={kabsat} />
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-2xs">المغطّاة من الألواح</div>
              <div className="stat-value text-primary">
                <Num value={balance.covered} />
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-2xs">الباقي</div>
              <div
                className={cn(
                  'stat-value',
                  exact
                    ? 'text-success'
                    : balance.balanced
                      ? 'text-warning'
                      : 'text-destructive',
                )}
              >
                <Num value={balance.remaining} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {exact ? (
              <Badge variant="soft-success" className="gap-1">
                <CheckCircle2 className="size-3" />
                متوازنة تماماً
              </Badge>
            ) : balance.balanced ? (
              <Badge variant="soft-warning">داخل السماحية ±10</Badge>
            ) : (
              <Badge variant="soft-destructive" className="gap-1">
                <AlertTriangle className="size-3" />
                {balance.warning}
              </Badge>
            )}
          </div>
        </div>

        <div className="bg-muted mt-3 h-2 overflow-hidden rounded-full">
          <div
            className={cn(
              'h-full transition-all',
              exact ? 'bg-success' : balance.balanced ? 'bg-warning' : 'bg-primary',
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
