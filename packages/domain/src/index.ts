export * from './tafsel';
export * from './optimal-tafsel';
export * from './weight';
export * from './kabsat';
export * from './pricing';
export * from './delivery';

/** يوم الأسبوع بالعربية — Myclass.day */
export const WEEKDAYS_AR = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const;

export function weekdayAr(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return '';
  return WEEKDAYS_AR[date.getDay()];
}

/** Myclass.mat_lam_vu — تسمية قيم UV / مت / لميع */
export function faceLabel(v: number | null | undefined): string {
  switch (v) {
    case 0:
      return 'لا يوجد';
    case 1:
      return 'وجه';
    case 2:
      return 'خلف';
    case 3:
      return 'وجهين';
    default:
      return ' ';
  }
}

/** Myclass.get_money — تنسيق المبالغ بفواصل الآلاف */
export function formatMoney(v: number | string | null | undefined): string {
  const num = typeof v === 'string' ? Number(v.replace(/,/g, '')) : v;
  if (num == null || !Number.isFinite(num)) return '0';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(num);
}

export function formatNumber(v: number | null | undefined, digits = 2): string {
  if (v == null || !Number.isFinite(v)) return '0';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(v);
}
