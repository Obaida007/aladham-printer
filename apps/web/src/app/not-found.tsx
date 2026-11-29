'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * صفحة «لا يوجد» — وهي أيضاً مَن يحمل الروابط القديمة.
 *
 * كانت البطاقة صفحةً مستقلّة (`/cards/45` و`/cards/45/pricing` …) ثم صارت
 * نافذةً فوق الجدول، فبقيت أربعة مسارات `[id]` مهمّتها التحويل. والمسار
 * المتغيّر لا يُصدَّر ساكناً: التصدير يريد قائمةً بالأرقام سلفاً، وأرقام
 * البطاقات لا تُعرَف وقت البناء.
 *
 * فالتحويل نُقل إلى هنا. أيّ مسار لا تعرفه الواجهة يصل إلى هذه الصفحة —
 * وفي المخرَج الساكن إلى `404.html` — فتقرأ المسار من المتصفّح، وتحوّل
 * إن كان رابط بطاقة قديماً، وتعتذر إن لم يكن. فالروابط والمفضّلات
 * القديمة باقية صالحة، وفي الوضعين سواء: التطوير والمخرَج الساكن.
 */

const LEGACY_CARD = /^\/cards\/(\d+)(?:\/(edit|pricing|deliveries))?\/?$/;

function legacyTarget(pathname: string): string | null {
  const m = LEGACY_CARD.exec(pathname);
  if (!m) return null;
  const mode = m[2] ? `&mode=${m[2]}` : '';
  return `/cards?card=${m[1]}${mode}`;
}

export default function NotFound() {
  const router = useRouter();
  // التحويل يُعرَف من المسار، والمسار لا يُقرأ إلا في المتصفّح
  const [redirecting, setRedirecting] = React.useState(true);

  React.useEffect(() => {
    const target = legacyTarget(window.location.pathname);
    if (target) router.replace(target);
    else setRedirecting(false);
  }, [router]);

  // لا وميضَ لرسالة الخطأ قبل التحويل
  if (redirecting) return null;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <FileQuestion className="text-muted-foreground/60 size-12" />
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">لا توجد هذه الصفحة</h1>
        <p className="text-muted-foreground text-sm">
          الرابط غير صحيح، أو أن الصفحة نُقلت إلى موضع آخر.
        </p>
      </div>
      <Button asChild>
        <Link href="/">الرئيسية</Link>
      </Button>
    </div>
  );
}
