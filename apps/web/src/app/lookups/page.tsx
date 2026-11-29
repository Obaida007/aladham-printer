'use client';

import { redirect } from 'next/navigation';

/**
 * كانت هذه الصفحة تجمع التجار والأصناف والمستودعات في ثلاث بطاقات متلاصقة.
 * صار لكلٍّ صفحته بجدولها وبحثها وترقيمها، وهي مجموعة في الشريط الجانبي
 * تحت «المراجع». هذا المسار يحوّل إلى أولها لتبقى الروابط القديمة صالحة.
 */
export default function LookupsRedirectPage() {
  redirect('/traders');
  return null;
}
