'use client';

import { Suspense } from 'react';
import { redirect, useSearchParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/misc';

/**
 * الإنشاء صار نافذة فوق جدول البطاقات. هذا المسار باقٍ ليبقى أي رابط قديم
 * أو مفضّلة في المتصفّح صالحاً: يحوّل إلى الجدول مع فتح النافذة.
 */
function Redirect() {
  const kind = useSearchParams().get('kind') ?? 'ORDER';
  redirect(`/cards?new=${encodeURIComponent(kind)}`);
  return null;
}

export default function NewCardPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <Redirect />
    </Suspense>
  );
}
