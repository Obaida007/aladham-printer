/**
 * معادلة الوزن — تتكرر في كل شاشة في البرنامج الأصلي وفي استعلامات SQL نفسها:
 *   الوزن (كغ) = الطول(سم) × العرض(سم) × الغراماج(غ/م²) × العدد ÷ 10,000,000
 * العشرة ملايين تجمع تحويلين: ÷10,000 (سم²←م²) و ÷1,000 (غرام←كيلوغرام).
 */
export const WEIGHT_DIVISOR = 10_000_000;

export function calcWeight(
  lengthCm: number,
  widthCm: number,
  gramage: number,
  count: number,
): number {
  const w = (lengthCm * widthCm * gramage * count) / WEIGHT_DIVISOR;
  return Number.isFinite(w) ? w : 0;
}

/** يقرّب الوزن إلى خانتين عشريتين — تنسيق "0.00" المستخدم في الأصل */
export function roundWeight(w: number): number {
  return Math.round(w * 100) / 100;
}

export interface WeightBreakdown {
  /** الوزن المطلوب: قياس القالب × الغراماج × الكبسات — صافي الورق نظرياً بلا هدر */
  required: number;
  /** مجموع الوزن المسحوب فعلاً من المخزن (قياس الألواح) */
  drawn: number;
  /** المتبقّي = المطلوب − المسحوب. سالب ⇐ تمّت تغطية الحاجة */
  net: number;
  /** نسبة الهدر الفعلية المستخلصة من الفرق بين الرقمين */
  wastePercent: number;
}

/**
 * توازن أوزان البطاقة. الفرق بين "المطلوب" و"المسحوب" هو الهدر بالضبط —
 * وهذا ما تحقّقنا منه على البطاقة 29: 105.36 ÷ 125.83 = 83.73% ⇒ هدر 16.27%.
 */
export function weightBreakdown(required: number, drawn: number): WeightBreakdown {
  return {
    required: roundWeight(required),
    drawn: roundWeight(drawn),
    net: roundWeight(required - drawn),
    wastePercent: drawn > 0 ? Math.round((1 - required / drawn) * 10000) / 100 : 0,
  };
}
