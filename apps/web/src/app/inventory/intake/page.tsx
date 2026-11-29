'use client';

import { redirect } from 'next/navigation';

/** إدخال الدفعة صار نافذة فوق جدول المخزون؛ هذا المسار يحوّل إليها. */
export default function IntakeRedirectPage() {
  redirect('/inventory?intake=1');
  return null;
}
