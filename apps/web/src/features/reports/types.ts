/** صفوف تقارير المطبعة — كما تردّها الخدمة */

export interface StockRow {
  className: string;
  gramage: number;
  sheets: number;
  weightKg: number;
  lines: number;
}

export interface MonthRow {
  month: string;
  kind: string;
  count: number;
  amount: number;
}

export interface CustomerRow {
  id: number;
  name: string;
  code: string | null;
  phone: string | null;
  cards: number;
  amount: number;
  open: number;
  priced: number;
  value: number;
}

export interface MoveRow {
  id: string;
  reason: string;
  delta: number;
  balance: number;
  note: string;
  createdAt: string;
  sheet: { id: string; code: string | null; gramage: number; class: { name: string } };
  card: { id: string; serialNumber: number; workName: string } | null;
}

/** سبب الحركة: نصّه ولونه */
export const MOVE_REASONS: Record<
  string,
  { label: string; variant: 'soft-success' | 'soft-destructive' | 'soft-primary' | 'outline' }
> = {
  CARD_CONSUME: { label: 'خصم لبطاقة', variant: 'soft-destructive' },
  CARD_RELEASE: { label: 'إعادة من بطاقة', variant: 'soft-success' },
  PURCHASE: { label: 'إدخال شراء', variant: 'soft-primary' },
  ADJUSTMENT: { label: 'تعديل يدوي', variant: 'outline' },
};

/** يوم/شهر/سنة بأرقام لاتينية مصفوفة */
export const fmtDay = (iso: string): string => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
