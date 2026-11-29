'use client';

import * as React from 'react';
import { Calculator, Scale, Truck, CircleDollarSign } from 'lucide-react';
import { faceLabel } from '@printer/domain';
import { cn } from '@/lib/utils';
import { kindInfo } from '@/lib/labels';
import { Field, Num, StatCard } from '@/components/shared';
import { Button } from '@/components/ui/button';
import type { CardDetailForEdit } from '@/components/card-editor/from-card';
import { Badge } from '@/components/ui/badge';
import { Col, FormSection } from '@/components/ui/form';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/misc';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableShell,
} from '@/components/ui/table';

/**
 * عرض البطاقة للقراءة — نفس ترتيب نموذج التحرير، بلا حقول إدخال.
 * يُستعمل داخل نافذة البطاقة، وزرّ «تعديل» يبدّل النافذة إلى نموذج التحرير.
 */
export type CardDetail = Omit<CardDetailForEdit, 'lines'> & {
  isPriced: boolean;
  isWorked: boolean;
  isReceived: boolean;
  isLate: boolean;
  customer: {
    id: number;
    name: string;
    code: string | null;
    phone: string | null;
    mobile: string | null;
  };
  pricing: { runningTotal: number; prepressTotal: number; unitPrice: number } | null;
  balance: { covered: number; remaining: number; balanced: boolean; warning?: string };
  weights: { required: number; drawn: number; net: number; wastePercent: number };
  delivered: number;
  deliveryStatus: { remaining: number; progress: number; isExcess: boolean };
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
  /** السطر نفسه الذي يحرّره النموذج، مزيداً بما تحسبه الخدمة للعرض */
  lines: Array<
    CardDetailForEdit['lines'][number] & {
      tafsel: number;
      wastePercent: number;
      weightKg: number;
      coveredKabsat: number;
      stock: { name: string };
    }
  >;
  atbak?: Array<{ sheetId: string; atbak: number }>;
};

function fmtDate(s?: string | null) {
  if (!s) return '—';
  const d = new Date(s);
  return Number.isNaN(d.getTime())
    ? '—'
    : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function CardView({
  data,
  onManageDeliveries,
  onCalculate,
}: {
  data: CardDetail;
  /** زرّ «إدارة الوصولات» يظهر فقط حين يعطيه المنادي إجراءً */
  onManageDeliveries?: () => void;
  /** فتح حاسبة التفصيل على قالب البطاقة واللوح المطلوب */
  onCalculate?: (sheetId: string) => void;
}) {
  return (
    <>
{/* شرائط الحالة */}
<div className="mb-5 flex flex-wrap gap-2">
  {data.isReceived ? (
    <Badge variant="soft-success">مُسلَّمة</Badge>
  ) : data.isLate ? (
    <Badge variant="soft-destructive">متأخرة</Badge>
  ) : (
    <Badge variant="soft-primary">مفتوحة</Badge>
  )}
  {data.isPriced ? (
    <Badge variant="soft-success">مسعَّرة</Badge>
  ) : (
    <Badge variant="soft-warning">غير مسعَّرة</Badge>
  )}
  {data.isPrepare && <Badge variant="outline">مبدئي</Badge>}
  {!data.balance.balanced && (
    <Badge variant="soft-destructive">{data.balance.warning}</Badge>
  )}
  {data.balance.remaining === 0 && <Badge variant="soft-success">متوازنة تماماً</Badge>}
</div>
{/*
  الترتيب: ما يسأل عنه المدير أولاً فوق (أرقام البطاقة الأربعة
  وحالتها)، ثم الأقسام بعرض الصفحة بنفس ترتيب نموذج التحرير، فيألف
  العين مكان كل شيء في الشاشتين. كان الأصل عمودين: عمود ضيّق ٣٨٠
  بكسل يحشر التعريف والأوزان والتسعيرة، وعمود واسع للجدول.
*/}
<div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
  <StatCard
    label="الكمية المطلوبة"
    value={<Num value={data.amount} />}
    hint={`${data.repeat} قطعة على اللوح`}
  />
  <StatCard
    label={data.kind === 'NSHRA' ? 'الأطباق' : 'الكبسات'}
    value={<Num value={data.kabsat} />}
    hint={
      data.balance.remaining === 0
        ? 'مغطّاة بالكامل'
        : `الباقي ${data.balance.remaining}`
    }
    tone={
      data.balance.remaining === 0
        ? 'success'
        : data.balance.balanced
          ? 'warning'
          : 'destructive'
    }
  />
  <StatCard
    label={data.deliveryStatus.isExcess ? 'سُلّم (زيادة)' : 'المسلَّم'}
    value={<Num value={data.delivered} />}
    hint={`${data.deliveryStatus.progress}% من الكمية`}
    tone={data.deliveryStatus.progress >= 100 ? 'success' : 'primary'}
    icon={Truck}
  />
  <StatCard
    label="سعر القطعة"
    value={data.pricing ? <Num value={data.pricing.unitPrice} digits={2} /> : '—'}
    hint={data.pricing ? 'التحضير مستثنى' : 'لم تُسعَّر بعد'}
    tone={data.pricing ? 'kraft' : 'default'}
    icon={CircleDollarSign}
  />
</div>

{/* شريط إنجاز التسليم — سطر واحد يغني عن قراءة الأرقام */}
<div className="bg-muted mb-5 h-1.5 overflow-hidden rounded-full">
  <div
    className={cn(
      'h-full transition-all',
      data.deliveryStatus.progress >= 100 ? 'bg-success' : 'bg-primary',
    )}
    style={{ width: `${Math.min(100, data.deliveryStatus.progress)}%` }}
  />
</div>

<div className="space-y-7">
  <FormSection
    title="تعريف البطاقة"
    description={`${kindInfo(data.kind).label} · ${data.customer.name}`}
  >
    <Col xs={12} md={4}>
      <Field label="قياس القالب">
        <span className="num">
          {data.formLength} × {data.formWidth}
        </span>
      </Field>
    </Col>
    <Col xs={12} md={4}>
      <Field label="رقم القالب">{data.templateNumber ?? '—'}</Field>
    </Col>
    <Col xs={12} md={4}>
      <Field label="التكرار">
        <Num value={data.repeat} />
      </Field>
    </Col>
    <Col xs={12} md={4}>
      <Field label="الغراماج">
        <Num value={data.gramage} /> غ/م²
      </Field>
    </Col>
    <Col xs={12} md={4}>
      <Field label="تاريخ الاستلام">{fmtDate(data.receivedDay)}</Field>
    </Col>
    <Col xs={12} md={4}>
      <Field label="تاريخ التسليم">
        <span className={data.isLate ? 'text-destructive' : undefined}>
          {fmtDate(data.finishedDay)}
        </span>
      </Field>
    </Col>
    {data.takem != null && (
      <Col xs={12} md={4}>
        <Field label="التقاطيع">
          <Num value={data.takem} />
          {data.takemNum ? ` × ${data.takemNum}` : ''}
        </Field>
      </Col>
    )}
    <Col xs={12} md={4}>
      <Field label="الهاتف" hint={data.customer.code ? `رقم ${data.customer.code}` : undefined}>
        <span className="num ltr">
          {data.customer.mobile || data.customer.phone || '—'}
        </span>
      </Field>
    </Col>
  </FormSection>

  <FormSection title="الألوان والمعالجات">
    <Col xs={12} md={6}>
      <Field label="اللون 1">{data.color1 || '—'}</Field>
    </Col>
    <Col xs={12} md={6}>
      <Field label="اللون 2">{data.color2 || '—'}</Field>
    </Col>
    <Col xs={12} md={6}>
      <Field label="اللون 3">{data.color3 || '—'}</Field>
    </Col>
    <Col xs={12} md={2}>
      <Field label="UV">{faceLabel(data.uv)}</Field>
    </Col>
    <Col xs={12} md={2}>
      <Field label="مت">{faceLabel(data.mat)}</Field>
    </Col>
    <Col xs={12} md={2}>
      <Field label="لميع">{faceLabel(data.lam)}</Field>
    </Col>
    <Col span={24}>
      <div className="flex flex-wrap gap-1.5">
        {data.tebo && <Badge variant="outline">طبو</Badge>}
        {data.brezo && <Badge variant="outline">بريزو</Badge>}
        {data.bals && <Badge variant="outline">بلص</Badge>}
        {data.sorm && <Badge variant="outline">سورم {data.sormNum ?? ''}</Badge>}
        {data.gto && <Badge variant="outline">جيتو {data.gtoNum ?? ''}</Badge>}
        {!data.tebo && !data.brezo && !data.bals && !data.sorm && !data.gto && (
          <span className="text-muted-foreground text-xs">لا معالجات إضافية</span>
        )}
      </div>
    </Col>
  </FormSection>

  <FormSection
    title="ألواح الكرتون"
    description="التفصيل والهدر محسوبان من قياس القالب واللوح"
  >
    <Col span={24}>
      <TableShell minRows={3}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الصنف</TableHead>
              <TableHead className="num">الرقم</TableHead>
              <TableHead className="num">غرام</TableHead>
              <TableHead className="num">القياس</TableHead>
              <TableHead className="num">التفصيل</TableHead>
              <TableHead className="num">% الهدر</TableHead>
              <TableHead className="num">العدد</TableHead>
              <TableHead className="num">كبسات</TableHead>
              {data.kind === 'NSHRA' && <TableHead className="num">أطباق</TableHead>}
              <TableHead className="num">الوزن</TableHead>
              <TableHead>المصدر</TableHead>
              {onCalculate && <TableHead className="no-print w-10" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.lines.length === 0 && (
              <TableEmpty
                colSpan={(data.kind === 'NSHRA' ? 11 : 10) + (onCalculate ? 1 : 0)}
              >
                لا ألواح في هذه البطاقة
              </TableEmpty>
            )}
            {data.lines.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="max-w-[110px] truncate text-xs">
                  {l.class.name}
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
                <TableCell className="num">
                  <Num value={l.quantity} />
                </TableCell>
                <TableCell className="num text-primary">
                  <Num value={l.coveredKabsat} />
                </TableCell>
                {data.kind === 'NSHRA' && (
                  <TableCell className="num text-xs">
                    <Num
                      value={
                        data.atbak?.find((a) => a.sheetId === l.sheetId)?.atbak ?? 0
                      }
                    />
                  </TableCell>
                )}
                <TableCell className="num text-xs">
                  <Num value={l.weightKg} digits={2} />
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[100px] truncate text-xs">
                  {l.source ?? '—'}
                </TableCell>
                {/*
                  حاسبة لكل سطر لا للبطاقة وحدها: البطاقة قد تجمع ألواحاً
                  بقياسات مختلفة، وسؤال «هل هناك قصّ أوفر؟» يُسأل عن لوح بعينه.
                */}
                {onCalculate && (
                  <TableCell className="no-print">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`حساب تفصيل ${l.length} × ${l.width}`}
                          onClick={() => onCalculate(l.sheetId)}
                        >
                          <Calculator className="size-3.5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>حساب التفصيل والهدر لهذا اللوح</TooltipContent>
                    </Tooltip>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={6} className="text-xs font-medium">
                المجموع
              </TableCell>
              <TableCell className="num font-semibold">
                <Num value={data.lines.reduce((s, l) => s + l.quantity, 0)} />
              </TableCell>
              <TableCell className="num font-semibold">
                <Num value={data.balance.covered} />
              </TableCell>
              {data.kind === 'NSHRA' && <TableCell />}
              <TableCell className="num font-semibold">
                <Num value={data.weights.drawn} digits={2} />
              </TableCell>
              <TableCell colSpan={onCalculate ? 2 : 1} />
            </TableRow>
          </TableFooter>
        </Table>
      </TableShell>
    </Col>

    {/* الأوزان تحت الجدول الذي تصفه، لا في عمود آخر */}
    <Col span={24}>
      <div className="bg-muted/30 grid gap-4 rounded-lg border p-4 sm:grid-cols-3 lg:grid-cols-6">
        <Field label="الوزن المطلوب">
          <Num value={data.weights.required} digits={2} /> كغ
        </Field>
        <Field label="الوزن المسحوب">
          <Num value={data.weights.drawn} digits={2} /> كغ
        </Field>
        <Field label="الوزن الصافي">
          <span className={data.weights.net < 0 ? 'text-success' : undefined}>
            <Num value={data.weights.net} digits={2} /> كغ
          </span>
        </Field>
        <Field label="الهدر المستخلص">
          <span className="inline-flex items-center gap-1">
            <Scale className="size-3.5 opacity-60" />
            <Num value={data.weights.wastePercent} digits={2} /> %
          </span>
        </Field>
        <Field label="الكبسات المغطّاة">
          <Num value={data.balance.covered} />
        </Field>
        <Field label="الباقي">
          <span
            className={cn(
              data.balance.remaining === 0
                ? 'text-success'
                : data.balance.balanced
                  ? 'text-warning'
                  : 'text-destructive',
            )}
          >
            <Num value={data.balance.remaining} />
          </span>
        </Field>
      </div>
    </Col>
  </FormSection>

  <FormSection
    title="التسليم"
    description="الطرود = الكمية ÷ محتوى الطرد · المحتوى الاضافي هو الباقي"
    action={
      onManageDeliveries && (
        <Button size="sm" variant="outline" className="no-print" onClick={onManageDeliveries}>
          <Truck className="size-3.5" />
          إدارة الوصولات
        </Button>
      )
    }
  >
    <Col span={24}>
      <TableShell minRows={3}>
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
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.deliveries.length === 0 && (
              <TableEmpty colSpan={7}>لا وصولات مسجَّلة بعد</TableEmpty>
            )}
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
                  <Num value={d.parcels} />
                </TableCell>
                <TableCell className="num">
                  <Num value={d.extra} />
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[160px] truncate text-xs">
                  {d.note || '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          {data.deliveries.length > 0 && (
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2} className="text-xs font-medium">
                  المجموع
                </TableCell>
                <TableCell className="num font-semibold">
                  <Num value={data.delivered} />
                </TableCell>
                <TableCell colSpan={4} />
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </TableShell>
    </Col>
  </FormSection>

  {data.pricing && (
    <FormSection title="التسعيرة" description="سعر القطعة من التشغيل وحده">
      <Col xs={12} md={6}>
        <Field label="تكلفة التشغيل" hint="تتكرر مع كل إعادة طلب">
          <Num value={data.pricing.runningTotal} digits={2} />
        </Field>
      </Col>
      <Col xs={12} md={6}>
        <Field label="التحضير الطباعي" hint="لمرة واحدة">
          <Num value={data.pricing.prepressTotal} digits={2} />
        </Field>
      </Col>
      <Col xs={12} md={6}>
        <Field label="المجموع الكلي">
          <Num
            value={data.pricing.runningTotal + data.pricing.prepressTotal}
            digits={2}
          />
        </Field>
      </Col>
      <Col xs={12} md={6}>
        <Field label="سعر القطعة" hint="التحضير مستثنى">
          <span className="text-primary font-semibold">
            <Num value={data.pricing.unitPrice} digits={2} />
          </span>
        </Field>
      </Col>
    </FormSection>
  )}

  {data.note && (
    <FormSection title="ملاحظات">
      <Col span={24}>
        <p className="text-sm whitespace-pre-wrap">{data.note}</p>
      </Col>
    </FormSection>
  )}
</div>
    </>
  );
}
