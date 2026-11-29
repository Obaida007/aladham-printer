'use client';

import * as React from 'react';
import { keepPreviousData, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/misc';

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // البيانات الأساسية (زبائن، أصناف، تجار، قوالب) لا تتغيّر أثناء
            // الجلسة إلا بتعديل صريح يُبطِل مفتاحها، فلا داعي لإعادة الجلب
            // كل 15 ثانية كما كان.
            staleTime: 120_000,
            gcTime: 600_000,
            refetchOnWindowFocus: false,
            refetchOnMount: false,
            retry: 1,
            // الجدول يُبقي الصفوف السابقة ظاهرة أثناء البحث بدل أن يُفرَّغ
            // ويُستبدل بهياكل تحميل مع كل حرف — وهو أكبر مصدر للإحساس بالبطء.
            placeholderData: keepPreviousData,
          },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={client}>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster position="top-center" dir="rtl" richColors closeButton />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
