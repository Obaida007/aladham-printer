/** صفّ البطاقة كما تُرجعه GET /cards */
export type CardRow = {
  id: string;
  serialNumber: number;
  kind: string;
  workName: string;
  amount: number;
  kabsat: number;
  repeat: number;
  formWidth: number;
  formLength: number;
  receivedDay: string;
  finishedDay: string;
  isPriced: boolean;
  isWorked: boolean;
  isReceived: boolean;
  isLate: boolean;
  delivered: number;
  deliveryStatus: { remaining: number; progress: number; isExcess: boolean };
  customer: { id: number; name: string; code: string | null };
  pricing: { runningTotal: number; prepressTotal: number; unitPrice: number } | null;
  _count: { sheets: number; deliveries: number };
};

/**
 * حالة البطاقة لوناً لا عموداً — تُطلى خلف الرقم التسلسلي.
 *   مُسلَّمة  أخضر    اكتملت الكمية
 *   متأخرة   أحمر    فات موعد التسليم ولم تكتمل
 *   مفتوحة   أزرق    قيد العمل
 * أما «غير مسعَّرة» فتظهر في خانة السعر، حيث يُبحث عنها.
 */
export function statusOf(c: { isReceived: boolean; isLate: boolean }) {
  if (c.isReceived) {
    return { key: 'done', label: 'مُسلَّمة', className: 'bg-success/15 text-success' };
  }
  if (c.isLate) {
    return { key: 'late', label: 'متأخرة', className: 'bg-destructive/15 text-destructive' };
  }
  return { key: 'open', label: 'مفتوحة', className: 'bg-primary/12 text-primary' };
}

export const STATUS_LEGEND = [
  { label: 'مفتوحة', className: 'bg-primary/60  text-primary' },
  { label: 'متأخرة', className: 'bg-destructive/60 text-destructive' },
  { label: 'مُسلَّمة', className: 'bg-success/60 text-success' },
];

export function fmtDate(s: string) {
  const d = new Date(s);
  return Number.isNaN(d.getTime())
    ? '—'
    : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
