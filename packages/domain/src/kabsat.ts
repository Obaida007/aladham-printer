/**
 * الكبسات: «الكبسة» مرور لوح طباعة واحد تحت الماكينة، و«التكرار» عدد القطع
 * المطبوعة على اللوح الواحد. لكل نوع بطاقة معادلته وسماحية هدر التحضير الخاصة به.
 * الأرقام 200 / 25 / 50 مكتوبة مباشرة في كود البرنامج الأصلي — ليست إعداداً من الواجهة.
 * هنا جعلناها ثوابت مُسمّاة يمكن تعديلها من مكان واحد.
 */

export type CardKind = 'ORDER' | 'VARIOUS' | 'BOOK' | 'NSHRA';

/** سماحية هدر التحضير المضافة تلقائياً لكل نوع */
export const SETUP_ALLOWANCE: Record<CardKind, number> = {
  ORDER: 200,
  VARIOUS: 200,
  BOOK: 25,
  NSHRA: 50,
};

export interface KabsatInput {
  kind: CardKind;
  /** الكمية المطلوبة */
  amount: number;
  /** التكرار: عدد القطع على اللوح */
  repeat: number;
  /** التقاطيع — للدفاتر فقط */
  takem?: number;
}

/**
 * عدد الكبسات المطلوب:
 *   عادي / منوعة : الكمية ÷ التكرار + 200
 *   دفاتر        : (الكمية × التقاطيع) ÷ التكرار + 25
 *   نشرة         : الكمية ÷ التكرار + 50
 * القسمة صحيحة (مقتطعة) كما في الأصل، لأن C# يقسم int/int.
 */
export function calcKabsat({ kind, amount, repeat, takem }: KabsatInput): number {
  if (!repeat || repeat <= 0) return 0;
  const allowance = SETUP_ALLOWANCE[kind];
  if (kind === 'BOOK') {
    const t = takem && takem > 0 ? takem : 1;
    return Math.trunc((amount * t) / repeat) + allowance;
  }
  return Math.trunc(amount / repeat) + allowance;
}

export interface BalanceLine {
  /** عدد الألواح المسحوبة من هذا السطر */
  sheets: number;
  /** تفصيل اللوح */
  tafsel: number;
}

/** حدّ التحذير عند الحفظ في الأصل: |الباقي| > 10 */
export const BALANCE_TOLERANCE = 10;

export interface BalanceResult {
  /** مجموع الكبسات المغطّاة = Σ (الألواح × التفصيل) */
  covered: number;
  /** الباقي = الكبسات المطلوبة − المغطّاة. يجب أن يصل إلى صفر */
  remaining: number;
  balanced: boolean;
  /** الملاحظة التي يضيفها الأصل تلقائياً عند تجاوز السماحية */
  warning?: string;
}

export function balanceCard(requiredKabsat: number, lines: BalanceLine[]): BalanceResult {
  const covered = lines.reduce((sum, l) => sum + l.sheets * l.tafsel, 0);
  const remaining = requiredKabsat - covered;
  const balanced = Math.abs(remaining) <= BALANCE_TOLERANCE;
  return {
    covered,
    remaining,
    balanced,
    warning: balanced ? undefined : 'العدد لا يساوي العدد المطلوب',
  };
}

/**
 * العدد المقترح عند اختيار لوح: min( الباقي ÷ التفصيل , المتوفر في المخزن )
 * نفس ما يفعله الأصل عند النقر المزدوج على سطر في جدول الألواح.
 */
export function suggestSheets(remaining: number, tafsel: number, available: number): number {
  if (!tafsel || tafsel <= 0) return 0;
  const want = Math.trunc(remaining / tafsel);
  if (want <= 0) return 0;
  return Math.min(want, available);
}

/**
 * النشرات تختلف: تحسب «عدد الأطباق» بدل الكبسات،
 * والأطباق = الكبسات ÷ التفصيل — وهذا هو العدد الذي يُخصم من المخزن.
 */
export function calcAtbak(kabsat: number, tafsel: number): number {
  if (!tafsel || tafsel <= 0) return 0;
  return Math.trunc(kabsat / tafsel);
}
