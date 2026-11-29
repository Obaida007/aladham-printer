'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Col, Row, type ColProps } from '@/components/ui/grid';

/**
 * نمط النماذج — منقول من «السهل ويب»
 * (components/form/form-col-item + form-control/FormControl).
 *
 * الفكرة: الحقل يصف نفسه بعنوانه وعرضه في سطر واحد، فيصير النموذج قائمةً
 * مسطّحة مقروءة بدل أكوام من <div className="space-y-1.5"> متشابهة. وحُذفت
 * هنا علاقة react-hook-form لأن هذا البرنامج يدير حالته بـ useState.
 */

/** عنوان الحقل: نجمة للمطلوب، ويحمرّ مع الخطأ */
export function FieldLabel({
  children,
  required,
  error,
  className,
  ...props
}: React.ComponentProps<'label'> & { required?: boolean; error?: boolean }) {
  return (
    <label
      className={cn(
        // ١٢ بكسل لا ١١: حروف «القاهرة» العربية مستديرة عريضة، وتحتها
        // بقليل تلتصق النقاط بالحروف فيصعب تمييز «ب» من «ت» بسرعة.
        'text-foreground/85 block text-xs leading-tight font-medium',
        error && 'text-destructive',
        className,
      )}
      {...props}
    >
      {children}
      {required && <span className="text-destructive ms-0.5">*</span>}
    </label>
  );
}

export interface FormControlProps {
  label?: React.ReactNode;
  required?: boolean;
  /** رسالة خطأ تحت الحقل، وتصبغ العنوان بالأحمر */
  error?: React.ReactNode;
  /** سطر خافت تحت الحقل يشرح القاعدة */
  hint?: React.ReactNode;
  /** العنوان إلى جانب الحقل بدل أن يكون فوقه */
  inline?: boolean;
  /** زر أو شارة تظهر في طرف سطر العنوان */
  action?: React.ReactNode;
  hidden?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** حقل واحد: عنوانه فوقه (أو جانبه)، وتحته تلميحه أو خطؤه */
export function FormControl({
  label,
  required,
  error,
  hint,
  inline,
  action,
  hidden,
  className,
  children,
}: FormControlProps) {
  const message = error ?? hint;

  if (inline) {
    return (
      <div className={cn('flex items-center gap-3', hidden && 'hidden', className)}>
        {label && (
          <FieldLabel required={required} error={!!error} className="w-24 shrink-0 text-sm">
            {label}
          </FieldLabel>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-1.5', hidden && 'hidden', className)}>
      {(label || action) && (
        <div className="flex min-h-4 items-center justify-between gap-2">
          {label ? (
            <FieldLabel required={required} error={!!error}>
              {label}
            </FieldLabel>
          ) : (
            <span />
          )}
          {action}
        </div>
      )}
      {children}
      {message && (
        <p className={cn('text-2xs leading-tight', error ? 'text-destructive' : 'text-muted-foreground')}>
          {message}
        </p>
      )}
    </div>
  );
}

export interface FormColItemProps extends FormControlProps, Omit<ColProps, 'children' | 'hidden'> {}

/**
 * حقل داخل الشبكة — المكوّن الذي يُبنى به النموذج كله.
 * العرض الافتراضي: عمود كامل على الجوّال، نصف على اللوحي، ثُلث على الشاشة.
 */
export function FormColItem({
  label,
  required,
  error,
  hint,
  inline,
  action,
  hidden,
  className,
  children,
  span,
  xs,
  sm,
  md,
  lg,
  xl,
  ...rest
}: FormColItemProps) {
  return (
    <Col
      span={span}
      xs={xs ?? 24}
      sm={sm ?? 12}
      md={md ?? 8}
      lg={lg}
      xl={xl}
      hidden={hidden}
      {...rest}
    >
      <FormControl
        label={label}
        required={required}
        error={error}
        hint={hint}
        inline={inline}
        action={action}
        className={className}
      >
        {children}
      </FormControl>
    </Col>
  );
}

/**
 * قسم من النموذج: عنوان خفيف وخطّ فاصل، ثم شبكة حقوله.
 * أخفّ من بطاقة كاملة (Card) لكل مجموعة — وهو ما كان يجعل النموذج
 * يبدو صناديق داخل صناديق.
 */
export function FormSection({
  title,
  description,
  action,
  className,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn('space-y-3', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-1.5">
        <h3 className="font-display text-primary text-sm font-semibold">{title}</h3>
        {description && (
          <p className="text-muted-foreground min-w-0 flex-1 truncate text-2xs">
            {description}
          </p>
        )}
        {action}
      </div>
      <Row>{children}</Row>
    </section>
  );
}

export { Col, Row };
