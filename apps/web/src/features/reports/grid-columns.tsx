import { Dash, Num } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import type { DataGridColumn } from '@/components/ui/data-grid';
import { fmtDay, MOVE_REASONS, type CustomerRow, type MoveRow, type StockRow } from './types';

/**
 * أعمدة جداول التقارير.
 *
 * كانت الصفحة ترسم جداولها الثلاثة بيدها: رأساً ثم جسماً ثم تذييلاً، بلا
 * فرز ولا بحث ولا ترقيم، وبرأسٍ لا يلتصق عند التمرير. وصفُ الأعمدة هنا
 * يجعلها كبقية جداول البرنامج، ويبقي الصفحة لترتيب الألسنة وجلب البيانات.
 */

/** جدول المخزون مجمَّعاً بالصنف والغراماج */
export function stockGridColumns(): Array<DataGridColumn<StockRow>> {
  return [
    {
      key: 'className',
      title: 'الصنف',
      value: (r) => r.className,
      className: 'max-w-[160px] truncate font-medium',
      render: (r) => r.className,
    },
    {
      key: 'gramage',
      title: 'الغراماج',
      numeric: true,
      value: (r) => r.gramage,
      render: (r) => <Num value={r.gramage} />,
    },
    {
      key: 'lines',
      title: 'سطور',
      numeric: true,
      value: (r) => r.lines,
      className: 'text-xs',
      render: (r) => <Num value={r.lines} />,
    },
    {
      key: 'sheets',
      title: 'عدد الألواح',
      numeric: true,
      value: (r) => r.sheets,
      render: (r) => <Num value={r.sheets} />,
    },
    {
      key: 'weightKg',
      title: 'الوزن (كغ)',
      numeric: true,
      value: (r) => r.weightKg,
      render: (r) => <Num value={r.weightKg} digits={1} />,
    },
  ];
}

/** جدول حركة الألواح */
export function movesGridColumns(): Array<DataGridColumn<MoveRow>> {
  return [
    {
      key: 'createdAt',
      title: 'التاريخ',
      numeric: true,
      value: (m) => m.createdAt,
      // معزول لاتينياً، فلا تُبدّل البيدي ترتيب اليوم والشهر
      className: 'ltr text-xs whitespace-nowrap',
      render: (m) => fmtDay(m.createdAt),
    },
    {
      key: 'reason',
      title: 'السبب',
      value: (m) => MOVE_REASONS[m.reason]?.label ?? m.reason,
      render: (m) => {
        const r = MOVE_REASONS[m.reason] ?? { label: m.reason, variant: 'outline' as const };
        return <Badge variant={r.variant}>{r.label}</Badge>;
      },
    },
    {
      key: 'sheet',
      title: 'اللوح',
      value: (m) => m.sheet.class.name,
      className: 'max-w-[160px] truncate text-xs',
      render: (m) => `${m.sheet.class.name} · ${m.sheet.code ?? m.sheet.id}`,
    },
    {
      key: 'gramage',
      title: 'غرام',
      numeric: true,
      value: (m) => m.sheet.gramage,
      render: (m) => <Num value={m.sheet.gramage} />,
    },
    {
      key: 'delta',
      title: 'الحركة',
      numeric: true,
      value: (m) => m.delta,
      /*
        الإشارة من `sign` لا من نصّ قبل الرقم: '+' المكتوبة يدفعها اتجاه
        الصفحة إلى يمين الرقم فتُقرأ «٣٦٢+».
      */
      render: (m) => (
        <Num
          value={m.delta}
          sign
          className={
            m.delta < 0 ? 'text-destructive' : m.delta > 0 ? 'text-success' : undefined
          }
        />
      ),
    },
    {
      key: 'balance',
      title: 'الرصيد',
      numeric: true,
      value: (m) => m.balance,
      render: (m) => <Num value={m.balance} />,
    },
    {
      key: 'card',
      title: 'البطاقة',
      numeric: true,
      value: (m) => m.card?.serialNumber ?? null,
      className: 'text-xs',
      render: (m) => (m.card ? <Num value={m.card.serialNumber} /> : <Dash />),
    },
    {
      key: 'note',
      title: 'ملاحظة',
      value: (m) => m.note,
      className: 'text-muted-foreground max-w-[180px] truncate text-xs',
      render: (m) => m.note || <Dash />,
    },
  ];
}

/** ملخّص الزبائن */
export function customersGridColumns(): Array<DataGridColumn<CustomerRow>> {
  return [
    {
      key: 'name',
      title: 'الزبون',
      value: (c) => c.name,
      className: 'max-w-[200px] truncate font-medium',
      render: (c) => c.name,
    },
    {
      key: 'code',
      title: 'الرقم',
      numeric: true,
      value: (c) => c.code,
      className: 'text-xs',
      // الرمز قد يكون حروفاً، فيُعرض كما هو لا كرقم
      render: (c) => c.code ?? <Dash />,
    },
    {
      key: 'cards',
      title: 'البطاقات',
      numeric: true,
      value: (c) => c.cards,
      render: (c) => <Num value={c.cards} />,
    },
    {
      key: 'open',
      title: 'مفتوحة',
      numeric: true,
      value: (c) => c.open,
      className: (c) => (c.open > 0 ? 'bg-primary/12' : undefined),
      // المفتوحة وحدها تُطوَّق: هي ما يُطلَب فعله، والصفر فيها راحة
      render: (c) =>
        c.open > 0 ? (
          <span  className="text-primary font-semibold">
            {c.open}
          </span>
        ) : (
          <Num value={0} />
        ),
    },
    {
      key: 'priced',
      title: 'مسعَّرة',
      numeric: true,
      value: (c) => c.priced,
      render: (c) => <Num value={c.priced} />,
    },
    {
      key: 'amount',
      title: 'الكميات',
      numeric: true,
      value: (c) => c.amount,
      render: (c) => <Num value={c.amount} />,
    },
    {
      key: 'value',
      title: 'القيمة',
      numeric: true,
      value: (c) => c.value,
      className: 'font-medium',
      render: (c) => <Num value={c.value} />,
    },
  ];
}
