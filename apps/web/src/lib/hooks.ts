'use client';

import * as React from 'react';
import type { SortDir } from '@/components/ui/table';

/**
 * يؤخّر القيمة حتى يتوقّف الكتابة. بدونه كان كل حرف في حقل البحث يطلق
 * طلباً على الخدمة ويعيد بناء الجدول كاملاً.
 */
export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = React.useState(value);

  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
}

/**
 * عرض جزئي للجداول الطويلة: المخزون قد يحوي آلاف الألواح، ورسم كل صفوفها
 * دفعةً واحدة يجمّد الصفحة. نرسم شريحةً ونزيدها بالطلب.
 */
export function usePaged<T>(rows: T[] | undefined, pageSize = 100) {
  const [limit, setLimit] = React.useState(pageSize);
  const total = rows?.length ?? 0;

  // أي تغيير في مجموعة النتائج يُعيد الشريحة إلى أولها
  React.useEffect(() => setLimit(pageSize), [rows, pageSize]);

  const visible = React.useMemo(
    () => (rows && total > limit ? rows.slice(0, limit) : rows),
    [rows, total, limit],
  );

  return {
    visible,
    total,
    shown: Math.min(limit, total),
    hasMore: total > limit,
    showMore: () => setLimit((l) => l + pageSize),
    showAll: () => setLimit(total),
  };
}

/**
 * فرز الجدول في المتصفّح — مقابل عملية الفرز في جدول «السهل ويب».
 * القائمة محمّلة أصلاً، فالفرز لا يستدعي الخدمة: نقرة على رأس العمود تكفي.
 *
 * المقارنة تراعي العربية (Intl.Collator) فتأتي «أ» قبل «ب» لا بترتيب
 * رموز يونيكود، والأرقام تُقارَن أرقاماً لا نصوصاً.
 */

const collator = new Intl.Collator('ar', { numeric: true, sensitivity: 'base' });

function compareValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1; // الفارغ إلى الآخر دائماً
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collator.compare(String(a), String(b));
}

export function useTableSort<T>(rows: T[] | undefined, pick: (row: T, key: string) => unknown) {
  const [key, setKey] = React.useState<string | null>(null);
  const [dir, setDir] = React.useState<SortDir>(null);

  const sortBy = React.useCallback((column: string, next: SortDir) => {
    setKey(next ? column : null);
    setDir(next);
  }, []);

  /** حالة الفرز لرأس عمود بعينه */
  const dirOf = React.useCallback(
    (column: string): SortDir => (key === column ? dir : null),
    [key, dir],
  );

  const sorted = React.useMemo(() => {
    if (!rows || !key || !dir) return rows;
    const sign = dir === 'asc' ? 1 : -1;
    // نسخة جديدة: الفرز في المكان يغيّر مصفوفة react-query المخزَّنة
    return [...rows].sort((a, b) => sign * compareValues(pick(a, key), pick(b, key)));
  }, [rows, key, dir, pick]);

  return { sorted, sortBy, dirOf, sortKey: key, sortDir: dir };
}

/**
 * ترقيم الصفحات للجداول — يحلّ محلّ «عرض المزيد».
 *
 * يبدأ بعشرة سطور، فيبقى ارتفاع الجدول ثابتاً مهما كبرت البيانات: شريط
 * الأدوات فوقه وشريط الترقيم تحته لا يبتعدان عن العين. ورفع المقاس من
 * القائمة يكبّر الجدول بقدر ما طُلب لا بقدر ما في القاعدة.
 */
export function usePagination<T>(rows: T[] | undefined, initialSize = 10) {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(initialSize);

  const total = rows?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  // تغيُّر النتائج (بحث أو فرز أو ترشيح) يعيدنا إلى أول صفحة، وإلا بقينا
  // على صفحة رقم ٧ وقد صارت النتائج صفحتين
  React.useEffect(() => setPage(1), [rows]);
  React.useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const visible = React.useMemo(() => {
    if (!rows) return rows;
    const start = (Math.min(page, totalPages) - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, page, pageSize, totalPages]);

  return {
    visible,
    page: Math.min(page, totalPages),
    pageSize,
    total,
    setPage,
    setPageSize: (size: number) => {
      setPageSize(size);
      setPage(1);
    },
  };
}
