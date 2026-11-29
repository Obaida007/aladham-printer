'use client';

import * as React from 'react';
import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/misc';

/** رأس صفحة: عنوان ووصف وأزرار إجراء */
export function PageHeader({
  title,
  description,
  children,
  eyebrow,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
    
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground mt-1 max-w-2xl text-sm">{description}</p>
        )}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** بطاقة مؤشّر: رقم كبير وعنوان ودلالة لون */
export function StatCard({
  label,
  value,
  unit,
  hint,
  tone = 'default',
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  hint?: string;
  tone?: 'default' | 'primary' | 'success' | 'warning' | 'destructive' | 'kraft';
  icon?: React.ElementType;
}) {
  const tones = {
    default: 'text-foreground',
    primary: 'text-primary',
    success: 'text-success',
    warning: 'text-warning',
    destructive: 'text-destructive',
    kraft: 'text-kraft',
  } as const;

  return (
    <Card className="gap-0 py-4">
      <CardContent className="px-4">
        <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
          {Icon && <Icon className="size-3.5" />}
          <span className="truncate">{label}</span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className={cn('stat-value', tones[tone])}>{value}</span>
          {unit && <span className="text-muted-foreground text-xs">{unit}</span>}
        </div>
        {hint && <div className="text-muted-foreground mt-1 text-2xs">{hint}</div>}
      </CardContent>
    </Card>
  );
}

/** حالات التحميل والخطأ والفراغ بشكل موحَّد */
export function DataState({
  loading,
  error,
  empty,
  emptyText = 'لا توجد بيانات',
  children,
  rows = 5,
}: {
  loading?: boolean;
  error?: unknown;
  empty?: boolean;
  emptyText?: string;
  children?: React.ReactNode;
  rows?: number;
}) {
  if (loading) {
    return (
      <div className="space-y-2 py-2">
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    const message = error instanceof Error ? error.message : 'حدث خطأ غير متوقَّع';
    return (
      <div className="border-destructive/30 bg-destructive/8 text-destructive flex items-start gap-3 rounded-lg border p-4 text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
        <div>
          <div className="font-medium">تعذّر تحميل البيانات</div>
          <div className="mt-0.5 opacity-90">{message}</div>
          <div className="mt-2 text-xs opacity-70">
            تأكّد من أن خدمة NestJS تعمل على المنفذ 3001 ومن أن قاعدة البيانات متاحة.
          </div>
        </div>
      </div>
    );
  }

  if (empty) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-12 text-sm">
        <Inbox className="size-7 opacity-40" />
        {emptyText}
      </div>
    );
  }

  return <>{children}</>;
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('size-4 animate-spin', className)} />;
}

/** حقل معلومة للقراءة فقط داخل البطاقات */
export function Field({
  label,
  children,
  hint,
  className,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <div className="text-muted-foreground text-2xs">{label}</div>
      <div className="mt-0.5 truncate text-sm font-medium">{children}</div>
      {hint && <div className="text-muted-foreground mt-0.5 text-2xs">{hint}</div>}
    </div>
  );
}

/**
 * رقم بخطّ أحادي ومحاذاة أرقام.
 *
 * ثلاثة أمور يحسمها هنا مرّةً واحدة بدل أن تُعاد في كل جدول:
 *
 * • الصفر يخفُت. في جدول فيه ثلاثون صفّاً معظمها أصفار كان الصفر يزاحم
 *   القيم الحقيقية بالسواد نفسه، فلا تعرف العين أين البيانات. الصفر خبرٌ
 *   صحيح لكنه ليس رقماً يُقرأ، فيبقى مكانه ويخفُت لونه.
 *
 * • الإشارة تُركَّب لا تُكتَب. كتابة '+' قبل الرقم في نصّ عربي تُرسله
 *   البيدي إلى الطرف الآخر فيظهر «5+»؛ `signDisplay` يضعها داخل الرقم.
 *
 * • الرقم معزول باتجاه لاتيني (`ltr`)، فالفاصلة والنقطة والإشارة لا
 *   يتبدّل ترتيبها حين يحيط بالرقم كلام عربي.
 */
export function Num({
  value,
  digits = 0,
  /** يُظهر '+' قبل الموجَب — لأعمدة الحركة والفرق */
  sign = false,
  /** خفوت الصفر؛ أوقفه حين يكون الصفر هو خبر الصفّ لا خلفيّته */
  dim = true,
  className,
}: {
  value: number | null | undefined;
  digits?: number;
  sign?: boolean;
  dim?: boolean;
  className?: string;
}) {
  const raw = value ?? 0;
  const v = Number.isFinite(raw) ? raw : 0;
  return (
    <span
      className={cn('num ltr', dim && v === 0 && 'text-muted-foreground/55', className)}
    >
      {new Intl.NumberFormat('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
        signDisplay: sign ? 'exceptZero' : 'auto',
      }).format(v)}
    </span>
  );
}

/**
 * لا قيمة: شرطة خافتة بعرض رقم. تُستعمل حيث يكون الحقل فارغاً أصلاً —
 * لا صفراً — فلا يُقرأ الفراغ كأنه قياس.
 */
export function Dash({ className }: { className?: string }) {
  return <span className={cn('text-muted-foreground/50 num', className)}>—</span>;
}
