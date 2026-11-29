'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { CalculatorDialog } from '@/features/calculator/calculator-dialog';

/**
 * الحاسبة صارت أداة تُفتح من أيقونة في الشريط الجانبي لا صفحةً مستقلة.
 * هذا المسار باقٍ ليبقى أي رابط قديم صالحاً: يفتح النافذة فوق لوحة
 * المؤشرات، فإغلاقها يترك المستخدم في شاشة عاملة لا في صفحة فارغة.
 */
export default function CalculatorRedirectPage() {
  const router = useRouter();
  const [open, setOpen] = React.useState(true);

  return (
    <CalculatorDialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) router.replace('/');
      }}
    />
  );
}
