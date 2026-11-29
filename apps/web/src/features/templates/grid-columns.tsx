import { computeTafsel } from '@printer/domain';
import { Num } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import type { DataGridColumn } from '@/components/ui/data-grid';
import { REFERENCE_SHEET, type Template } from './types';

/** أعمدة جدول القوالب */
export function templatesGridColumns(): Array<DataGridColumn<Template>> {
  const tafselOf = (t: Template) =>
    computeTafsel(t.width, t.length, REFERENCE_SHEET.width, REFERENCE_SHEET.length);

  return [
    {
      key: 'measure',
      title: 'الوصف',
      value: (t) => t.measure,
      className: 'max-w-[220px] truncate font-medium',
      render: (t) => t.measure,
    },
    {
      key: 'templateNumber',
      title: 'رقم القالب',
      numeric: true,
      value: (t) => t.templateNumber,
      className: 'text-xs',
      render: (t) => t.templateNumber || '—',
    },
    {
      key: 'size',
      title: 'القياس',
      numeric: true,
      className: 'whitespace-nowrap',
      render: (t) => `${t.length} × ${t.width}`,
    },
    {
      key: 'repeat',
      title: 'التكرار',
      numeric: true,
      value: (t) => t.repeat,
      render: (t) => <Num value={t.repeat} />,
    },
    {
      key: 'gramage',
      title: 'الغراماج',
      numeric: true,
      value: (t) => t.gramage,
      render: (t) => t.gramage,
    },
    {
      // مرجع سريع لا بديل عن جدول اختيار اللوح في البطاقة
      key: 'tafsel',
      title: `من لوح ${REFERENCE_SHEET.length} × ${REFERENCE_SHEET.width}`,
      numeric: true,
      value: (t) => tafselOf(t).tafsel,
      render: (t) => {
        const r = tafselOf(t);
        return (
          <span className="flex items-center justify-end gap-1.5">
            <span className="font-semibold">{r.tafsel}</span>
            <Badge
              variant={
                r.wastePercent <= 10
                  ? 'soft-success'
                  : r.wastePercent <= 20
                    ? 'soft-warning'
                    : 'soft-destructive'
              }
            >
              {r.wastePercent}%
            </Badge>
          </span>
        );
      },
    },
    {
      key: 'works',
      title: 'الأعمال',
      numeric: true,
      value: (t) => t._count.works,
      render: (t) => <Num value={t._count.works} />,
    },
  ];
}
