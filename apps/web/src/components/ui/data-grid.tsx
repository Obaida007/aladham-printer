'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useDebounced, usePagination, useTableSort } from '@/lib/hooks';
import { LocalSearchIndex, type SearchableFields } from '@/lib/search';
import { Search, X } from 'lucide-react';
import { DataState } from '@/components/shared';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import {
  SortableHead,
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableShell,
} from '@/components/ui/table';

/**
 * جدول معرَّف بأعمدته — منقول عن نمط «السهل ويب»
 * (features/bonds/components/simple/grid-columns.tsx + IndexDataGrid).
 *
 * كانت كل شاشة تكتب جدولها بيدها: رأساً ثم جسماً ثم تذييلاً، فيتكرّر مئة
 * سطر من JSX في كل صفحة، ويُنسى في أحدها صنفُ محاذاة أو زرّ فرز. هنا
 * يصف العمودُ نفسه مرة واحدة — عنوانه ومن أين يقرأ وكيف يُعرض وكيف يُفرز —
 * ويتولّى هذا المكوّن الباقي: الفرز والترقيم والفراغ والتحميل والأخطاء.
 */
export interface DataGridColumn<T> {
  /** مفتاح العمود: يُستعمل للفرز والتعرّف، فليكن ثابتاً */
  key: string;
  title: React.ReactNode;
  /** القيمة التي يُفرز بها العمود؛ بدونها لا فرز */
  value?: (row: T) => string | number | boolean | null | undefined;
  /** ما يُرسم في الخانة؛ بدونه تُرسم القيمة كما هي */
  render?: (row: T) => React.ReactNode;
  /** رقمي: خطّ أحادي وأرقام متراصفة */
  numeric?: boolean;
  /** يُخفى العمود كلياً — للأعمدة التي تخصّ نوعاً دون آخر */
  hidden?: boolean;
  width?: string;
  className?: string | ((row: T) => string | undefined);
  headClassName?: string;
}

/**
 * البحث فوق الجدول — بصورة واحدة في كل الشاشات.
 *
 * صورتان بحسب حجم البيانات:
 *  • محلّي (`fields`): الصفوف محمّلة كلها، فالترشيح في المتصفّح بمحرّك
 *    البحث العربي المنقول — يطابق صيغ الهمزة والتاء المربوطة، ويقرأ
 *    الأرقام العربية، ويجد الكلمة بصوتها. بلا طلب ولا انتظار.
 *  • موجَّه (`value` + `onChange`): الصفحة تملك الحقل وتسأل الخدمة، لأن
 *    جدولها أكبر مما يُحمَّل دفعةً واحدة (البطاقات والمخزون).
 */
export type DataGridSearch<T> =
  | { placeholder?: string; fields: (row: T) => SearchableFields; value?: never; onChange?: never }
  | {
      placeholder?: string;
      fields?: never;
      value: string;
      onChange: (value: string) => void;
    };

export interface DataGridProps<T> {
  rows: T[] | undefined;
  columns: Array<DataGridColumn<T>>;
  rowKey: (row: T) => string;
  /** حقل البحث فوق الجدول */
  search?: DataGridSearch<T>;
  /** مرشِّحات إضافية تُعرض بجانب حقل البحث */
  toolbar?: React.ReactNode;
  loading?: boolean;
  error?: unknown;
  emptyText?: string;
  /** وحدة العدّ في شريط الترقيم: بطاقة، لوح، زبون… */
  unit?: string;
  pageSize?: number;
  /** نقرة على الصفّ — تجعل الصفّ قابلاً للنقر */
  onRowClick?: (row: T) => void;
  /** أزرار في آخر كل صفّ؛ نقرها لا يُفعّل نقرة الصفّ */
  actions?: (row: T) => React.ReactNode;
  actionsWidth?: string;
  /** صفّ مجاميع أسفل الجدول — يستقبل الصفوف كلها لا صفحةً واحدة */
  renderFooter?: (rows: T[]) => React.ReactNode;
  /** أدنى عدد صفوف يحجز الجدول ارتفاعها */
  minRows?: number;
  maxHeight?: string;
  className?: string;
}

export function DataGrid<T>({
  rows,
  columns,
  rowKey,
  search,
  toolbar,
  loading,
  error,
  emptyText = 'لا توجد بيانات',
  unit = 'سطر',
  pageSize = 10,
  onRowClick,
  actions,
  actionsWidth = 'w-28',
  renderFooter,
  minRows = 10,
  maxHeight = 'calc(100dvh - 280px)',
  className,
}: DataGridProps<T>) {
  const shown = React.useMemo(() => columns.filter((c) => !c.hidden), [columns]);

  // البحث المحلّي: الفهرس يحفظ الصيغة المطويّة لكل صفّ فلا تُطوى مع كل حرف
  const [localQuery, setLocalQuery] = React.useState('');
  const localTerm = useDebounced(localQuery, 200);
  const index = React.useMemo(
    () => (search?.fields ? new LocalSearchIndex<object>(search.fields as never) : null),
    [search?.fields],
  );
  const searched = React.useMemo(() => {
    if (!rows || !index || !localTerm.trim()) return rows;
    return index.search(rows as object[], localTerm) as T[];
  }, [rows, index, localTerm]);

  const isControlled = search?.value !== undefined;
  const queryValue = isControlled ? search.value : localQuery;
  const setQueryValue = isControlled ? search.onChange : setLocalQuery;

  // الفرز يقرأ من `value` الخاصة بالعمود، فلا تعرف هذه الطبقة شكل الصفّ
  const pick = React.useCallback(
    (row: T, key: string) => shown.find((c) => c.key === key)?.value?.(row) ?? null,
    [shown],
  );
  const { sorted, sortBy, dirOf } = useTableSort(searched, pick);
  const paged = usePagination(sorted, pageSize);

  const colCount = shown.length + (actions ? 1 : 0);

  return (
    <div className={className}>
      {(search || toolbar) && (
        <Card className="mb-4 py-3">
          <CardContent className="flex flex-wrap items-center gap-3 px-4">
            {search && (
              <div className="relative min-w-[220px] flex-1">
                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2" />
                <Input
                  value={queryValue}
                  onChange={(e) => setQueryValue(e.target.value)}
                  placeholder={search.placeholder ?? 'ابحث…'}
                  aria-label="بحث في الجدول"
                  className="ps-9 pe-8"
                />
                {queryValue && (
                  <button
                    type="button"
                    aria-label="مسح البحث"
                    onClick={() => setQueryValue('')}
                    className="text-muted-foreground hover:text-foreground absolute top-1/2 end-2.5 -translate-y-1/2"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            )}
            {toolbar}
          </CardContent>
        </Card>
      )}

      <DataState loading={loading} error={error} rows={pageSize}>
        <TableShell maxHeight={maxHeight} minRows={minRows}>
          <Table>
            <TableHeader>
              <TableRow>
                {shown.map((col) =>
                  col.value ? (
                    <SortableHead
                      key={col.key}
                      title={col.title}
                      dir={dirOf(col.key)}
                      onSort={(d) => sortBy(col.key, d)}
                      className={cn(col.numeric && 'num', col.width, col.headClassName)}
                    />
                  ) : (
                    <TableHead
                      key={col.key}
                      className={cn(col.numeric && 'num', col.width, col.headClassName)}
                    >
                      {col.title}
                    </TableHead>
                  ),
                )}
                {actions && <TableHead className={actionsWidth} />}
              </TableRow>
            </TableHeader>

            <TableBody>
              {paged.total === 0 && <TableEmpty colSpan={colCount}>{emptyText}</TableEmpty>}
              {paged.visible?.map((row) => (
                <TableRow
                  key={rowKey(row)}
                  className={cn(onRowClick && 'row-link')}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {shown.map((col) => (
                    <TableCell
                      key={col.key}
                      className={cn(
                        col.numeric && 'num',
                        typeof col.className === 'function' ? col.className(row) : col.className,
                      )}
                    >
                      {col.render ? col.render(row) : String(col.value?.(row) ?? '—')}
                    </TableCell>
                  ))}
                  {actions && (
                    // نقر الأزرار لا يصعد إلى الصفّ فيفتح نافذته
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-0.5">{actions(row)}</div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>

            {renderFooter && sorted && sorted.length > 0 && (
              <TableFooter>{renderFooter(sorted)}</TableFooter>
            )}
          </Table>
        </TableShell>

        <Pagination
          page={paged.page}
          pageSize={paged.pageSize}
          total={paged.total}
          onPageChange={paged.setPage}
          onPageSizeChange={paged.setPageSize}
          unit={unit}
        />
      </DataState>
    </div>
  );
}
