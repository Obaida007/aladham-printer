import { faceLabel } from '@printer/domain';
import { Num } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import type { DataGridColumn } from '@/components/ui/data-grid';
import type { Template } from '@/features/templates/types';

/** العمل — يربط زبوناً بقالب، ويحمل معالجاته الثابتة */
export type Work = {
  id: string;
  name: string;
  customerId: number;
  templateId: number;
  uv: number;
  lam: number;
  mat: number;
  bals: boolean;
  template: Template;
  customer: { id: number; name: string; code: string | null };
  _count: { cards: number };
};

/** أعمدة جدول الأعمال */
export function worksGridColumns(): Array<DataGridColumn<Work>> {
  return [
    {
      key: 'name',
      title: 'العمل',
      value: (w) => w.name,
      className: 'max-w-[200px] truncate font-medium',
      render: (w) => w.name,
    },
    {
      key: 'customer',
      title: 'الزبون',
      value: (w) => w.customer.name,
      className: 'text-muted-foreground max-w-[150px] truncate text-xs',
      render: (w) => w.customer.name,
    },
    {
      key: 'template',
      title: 'القالب',
      value: (w) => w.template.measure,
      className: 'text-xs',
      render: (w) => w.template.measure,
    },
    {
      key: 'size',
      title: 'القياس',
      numeric: true,
      className: 'whitespace-nowrap',
      render: (w) => `${w.template.length} × ${w.template.width}`,
    },
    {
      key: 'repeat',
      title: 'التكرار',
      numeric: true,
      value: (w) => w.template.repeat,
      render: (w) => w.template.repeat,
    },
    {
      key: 'gramage',
      title: 'الغراماج',
      numeric: true,
      value: (w) => w.template.gramage,
      render: (w) => w.template.gramage,
    },
    {
      // المعالجات تُنقل إلى البطاقة تلقائياً عند اختيار العمل
      key: 'finishes',
      title: 'المعالجات',
      render: (w) => {
        const tags: string[] = [];
        if (w.uv > 0) tags.push(`UV ${faceLabel(w.uv)}`);
        if (w.mat > 0) tags.push(`مت ${faceLabel(w.mat)}`);
        if (w.lam > 0) tags.push(`لميع ${faceLabel(w.lam)}`);
        if (w.bals) tags.push('بلص');
        if (tags.length === 0) return <span className="text-muted-foreground text-xs">—</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {tags.map((t) => (
              <Badge key={t} variant="outline" className="text-2xs">
                {t}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      key: 'cards',
      title: 'البطاقات',
      numeric: true,
      value: (w) => w._count.cards,
      render: (w) => <Num value={w._count.cards} />,
    },
  ];
}
