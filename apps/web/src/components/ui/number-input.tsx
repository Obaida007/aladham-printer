'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { toLatinDigits } from '@/lib/numbers';

/**
 * حقل رقمي — منقول من «السهل ويب» (components/number-input/CustomizedInputNumber).
 * يقبل الأرقام العربية (٠-٩) والفارسية (۰-۹) والفاصلة العشرية العربية (٫)
 * ويحوّلها لاتينيةً قبل أن تصل إلى النموذج، ويمنع ما سواها.
 *
 * الحقل نصّي لا type="number" عن قصد: المتصفّح يرفض الأرقام العربية في حقل
 * رقمي ويُفرّغ القيمة، فلا تصل إلى معالجنا أصلاً. يبقى مظهره وسلوكه رقمياً
 * بـ inputMode (لوحة أرقام على الجوّال) وبـ data-numeric (خطّ أحادي، يسار).
 */
const ALLOWED_KEY = /^[0-9.٠-٩۰-۹٫]$/;
const CONTROL_KEYS = new Set([
  'Backspace',
  'Delete',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Tab',
  'Enter',
  'Escape',
]);

/** ما يبقى بعد التحويل: أرقام ونقطة عشرية واحدة وإشارة سالب في الأول */
function clean(raw: string, allowMinus: boolean): string {
  let text = toLatinDigits(raw).replace(allowMinus ? /[^0-9.-]/g : /[^0-9.]/g, '');
  const negative = allowMinus && text.startsWith('-');
  text = text.replace(/-/g, '');
  const [whole, ...rest] = text.split('.');
  if (rest.length > 0) text = `${whole}.${rest.join('')}`;
  return negative ? `-${text}` : text;
}

export function NumberInput({
  allowMinus = false,
  onKeyDown,
  onChange,
  className,
  ...rest
}: Omit<React.ComponentProps<typeof Input>, 'type'> & { allowMinus?: boolean }) {
  return (
    <Input
      type="text"
      inputMode={allowMinus ? 'text' : 'decimal'}
      autoComplete="off"
      data-numeric="true"
      className={className}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        // معالج خاص أوقف الحدث ⇒ له الكلمة الأخيرة
        if (e.defaultPrevented) return;

        const { key, ctrlKey, metaKey } = e;
        if (ctrlKey || metaKey) return; // النسخ واللصق والتراجع
        if (key.length > 1) return; // المفاتيح الوظيفية وأسهم التنقّل
        if (ALLOWED_KEY.test(key)) return;
        if (allowMinus && key === '-') return;

        e.preventDefault();
      }}
      onChange={(e) => {
        // اللصق يمرّ من هنا لا من keyDown، فالتنقية تجري على القيمة كاملةً
        const next = clean(e.target.value, allowMinus);
        if (next !== e.target.value) e.target.value = next;
        onChange?.(e);
      }}
      {...rest}
    />
  );
}

export { CONTROL_KEYS };
