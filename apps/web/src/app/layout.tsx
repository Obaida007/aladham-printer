import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Providers } from '@/components/providers';
import { AppShell } from '@/components/app-shell';

/**
 * الخطوط مخزَّنة داخل المستودع (src/fonts) لا تُجلب من Google وقت البناء.
 *
 * كان البناء يفشل من حين لآخر برسالة «Retrying…» لأن next/font/google ينزّل
 * ملفات الخطوط لحظة البناء، وشبكة الورشة لا يُعتمد عليها. الملفات هنا هي
 * نفسها التي كان ينزّلها، فالمظهر لم يتغيّر — وصار البناء يعمل بلا إنترنت،
 * وهو أصلاً شرط هذا البرنامج: يعمل على جهاز في المطبعة بلا اتصال.
 *
 * «القاهرة» خطّ متغيّر (variable) واحد يغطّي الأوزان ٤٠٠–٧٠٠، فملف واحد
 * لكل مجموعة محارف يكفي بدل أربعة.
 */
const cairo = localFont({
  src: [
    { path: '../fonts/cairo-arabic.woff2', weight: '400 700', style: 'normal' },
    { path: '../fonts/cairo-latin.woff2', weight: '400 700', style: 'normal' },
    { path: '../fonts/cairo-latin-ext.woff2', weight: '400 700', style: 'normal' },
  ],
  variable: '--font-cairo',
  display: 'swap',
  fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
});

// الأرقام وحدها بخطّ أحادي العرض حتى تتراصف خانات الجداول
const plexMono = localFont({
  src: [
    { path: '../fonts/plex-mono-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/plex-mono-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/plex-mono-600.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-plex-mono',
  display: 'swap',
  fallback: ['Cascadia Mono', 'Consolas', 'monospace'],
});

export const metadata: Metadata = {
  title: {
    default: 'فيصل و ادهم',
    template: '%s · فيصل و ادهم',
  },
  description: 'نظام إدارة مطبعة الكرتون: بطاقات العمل، التفصيل والهدر، التسعير، والمخزون.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
