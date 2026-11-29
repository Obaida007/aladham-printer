/**
 * التسعير — نقل حرفي من frm_account.getTotalPrice في Printer.exe.
 *
 * الدالة تفصل التكلفة إلى مجموعتين لا تُجمعان في سعر القطعة:
 *   أ) تكلفة التشغيل (running)    — تتكرر مع كل إعادة طلب
 *   ب) التحضير الطباعي (prepress) — كليشيه وقالب وسورم وجيتو: تكلفة لمرة واحدة
 * سعر القطعة = التشغيل ÷ الكمية المطلوبة   ← التحضير مستثنى عن قصد.
 *
 * أُصلح هنا عطلان موثّقان في الأصل:
 *   1) قسمة على صفر في سعر القطعة بلا أي حماية (البطاقة 30 كميتها صفر ⇒ ∞).
 *   2) استخدام float للمبالغ. هنا نحسب بـ double ونقرّب التقديم فقط.
 */

/** حد أدنى مخفي في الأصل: تسعير الألوان وحده يُحاسب على 1000 كبسة كأدنى */
export const COLOR_MIN_KABSAT = 1000;

/** قيمة combo الوجهين — عندها يُضرب سعر UV/مت/لميع في 2 */
export const BOTH_FACES = 3;

/** 0 لا يوجد · 1 وجه · 2 خلف · 3 وجهين */
export const FACE_LABELS = ['لا يوجد', 'وجه', 'خلف', 'وجهين'] as const;
export type FaceValue = 0 | 1 | 2 | 3;

export interface PriceSheetLine {
  /** سعر البيع المُدخل لهذا السطر */
  salePrice: number;
  /** عدد الألواح المسحوبة */
  sheets: number;
  /** وزن السطر (كغ) */
  weight: number;
  /** pricetype: true ⇒ السعر بالوزن، false ⇒ السعر بعدد الألواح */
  byWeight: boolean;
}

export interface PriceInput {
  /** عدد الكبسات الفعلي للبطاقة */
  kabsat: number;
  /** الكمية المطلوبة — مقام سعر القطعة */
  requiredAmount: number;

  /** حقول الألوان الثلاثة: نص حر، أول حرف منه هو عدد الألوان */
  color1?: string;
  color2?: string;
  color3?: string;
  colorPrice1?: number;
  colorPrice2?: number;
  colorPrice3?: number;

  uv?: FaceValue;
  uvPrice?: number;
  mat?: FaceValue;
  matPrice?: number;
  lam?: FaceValue;
  lamPrice?: number;

  notePrice?: number;
  harari?: number;
  bals?: number;
  kharez?: number;
  tagmea?: number;
  tarkem?: number;

  /** اللصق يُضرب في الكمية المطلوبة */
  lask?: number;

  /** التحضير الطباعي */
  sormPrice?: number;
  sormNum?: number;
  gtoPrice?: number;
  gtoNum?: number;
  kleshi?: number;
  kalep?: number;

  /** سطور الألواح */
  lines?: PriceSheetLine[];
}

export interface PriceLineBreakdown {
  key: string;
  label: string;
  /** المجموعة: تشغيل أم تحضير */
  group: 'running' | 'prepress';
  value: number;
  /** شرح مختصر لكيفية الحساب — يُعرض في الواجهة */
  formula?: string;
}

export interface PriceResult {
  /** أ — تكلفة التشغيل */
  running: number;
  /** ب — التحضير الطباعي */
  prepress: number;
  /** المجموع الكلي = التشغيل + التحضير */
  total: number;
  /** سعر القطعة = التشغيل ÷ الكمية (التحضير مستثنى) */
  unitPrice: number;
  /** هل طُبّق الحد الأدنى 1000 كبسة على تسعير الألوان؟ */
  colorMinApplied: boolean;
  /** عدد الكبسات المستخدم في تسعير الألوان بعد الحد الأدنى */
  colorKabsat: number;
  breakdown: PriceLineBreakdown[];
  warnings: string[];
}

/**
 * عدد الألوان يُقرأ من أول حرف في نص اللون — حرفياً Substring(0, 1) في الأصل.
 * مثال: "4 نيتبنيب يبيباتيب" ⇒ 4 ألوان، والباقي وصف حرّ للأحبار.
 * إن لم يبدأ النص برقم، الأصل يرمي استثناءً. هنا نرجع null ونرفع تحذيراً.
 */
export function parseColorCount(text?: string | null): number | null {
  if (!text) return null;
  const first = text.trim().charAt(0);
  if (first === '') return null;
  const n = Number(first);
  return Number.isInteger(n) ? n : null;
}

function faceMultiplier(face?: FaceValue): number {
  return face === BOTH_FACES ? 2 : 1;
}

const n = (v?: number) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const round2 = (v: number) => Math.round(v * 100) / 100;

export function calcPrice(input: PriceInput): PriceResult {
  const warnings: string[] = [];
  const breakdown: PriceLineBreakdown[] = [];

  const kabsat = n(input.kabsat);
  const colorKabsat = Math.max(kabsat, COLOR_MIN_KABSAT);
  const colorMinApplied = kabsat < COLOR_MIN_KABSAT && kabsat > 0;

  let running = 0;
  let prepress = 0;

  // ── الألوان: عدد الألوان × سعر اللون × max(الكبسات, 1000) ÷ 1000
  const colorFields: Array<[string, string | undefined, number | undefined]> = [
    ['color1', input.color1, input.colorPrice1],
    ['color2', input.color2, input.colorPrice2],
    ['color3', input.color3, input.colorPrice3],
  ];
  colorFields.forEach(([key, text, price], i) => {
    if (!text || text.trim() === '') return;
    const count = parseColorCount(text);
    if (count === null) {
      warnings.push(`تأكد من ادخال عدد الالوان ببداية النص (${key})`);
      return;
    }
    const value = (count * n(price) * colorKabsat) / 1000;
    running += value;
    breakdown.push({
      key,
      label: `ألوان ${i + 1}`,
      group: 'running',
      value: round2(value),
      formula: `${count} × ${n(price)} × ${colorKabsat} ÷ 1000`,
    });
  });

  // ── UV / مت / لميع: الكبسات × السعر، ×2 إذا كان "وجهين"
  const faces: Array<[string, string, FaceValue | undefined, number | undefined]> = [
    ['uv', 'UV', input.uv, input.uvPrice],
    ['mat', 'مت', input.mat, input.matPrice],
    ['lam', 'لميع', input.lam, input.lamPrice],
  ];
  faces.forEach(([key, label, face, price]) => {
    const mult = faceMultiplier(face);
    const value = kabsat * n(price) * mult;
    running += value;
    if (value !== 0) {
      breakdown.push({
        key,
        label,
        group: 'running',
        value: round2(value),
        formula: `${kabsat} × ${n(price)}${mult === 2 ? ' × 2 (وجهين)' : ''}`,
      });
    }
  });

  // ── بنود ثابتة على التشغيل
  const flat: Array<[string, string, number | undefined]> = [
    ['note', 'ملاحظة', input.notePrice],
    ['harari', 'حراري', input.harari],
    ['bals', 'بلص', input.bals],
    ['kharez', 'خارز', input.kharez],
    ['tagmea', 'تجميعة', input.tagmea],
    ['tarkem', 'ترقيم', input.tarkem],
  ];
  flat.forEach(([key, label, v]) => {
    const value = n(v);
    running += value;
    if (value !== 0) breakdown.push({ key, label, group: 'running', value: round2(value) });
  });

  // ── اللصق × الكمية المطلوبة
  const laskValue = n(input.lask) * n(input.requiredAmount);
  running += laskValue;
  if (laskValue !== 0) {
    breakdown.push({
      key: 'lask',
      label: 'لصق',
      group: 'running',
      value: round2(laskValue),
      formula: `${n(input.lask)} × ${n(input.requiredAmount)}`,
    });
  }

  // ── الورق: لكل سطر — pricetype ? السعر × الوزن : السعر × عدد الألواح
  let paper = 0;
  (input.lines ?? []).forEach((line, i) => {
    const value = line.byWeight
      ? n(line.salePrice) * n(line.weight)
      : n(line.salePrice) * n(line.sheets);
    paper += value;
    breakdown.push({
      key: `paper_${i}`,
      label: `ورق — سطر ${i + 1}`,
      group: 'running',
      value: round2(value),
      formula: line.byWeight
        ? `${n(line.salePrice)} × ${n(line.weight)} كغ`
        : `${n(line.salePrice)} × ${n(line.sheets)} لوح`,
    });
  });
  running += paper;

  // ── ب) التحضير الطباعي: سورم × عددها + جيتو × عدده + كليشيه + قالب
  const sormValue = n(input.sormPrice) * n(input.sormNum);
  prepress += sormValue;
  if (sormValue !== 0) {
    breakdown.push({
      key: 'sorm',
      label: 'سورم',
      group: 'prepress',
      value: round2(sormValue),
      formula: `${n(input.sormPrice)} × ${n(input.sormNum)}`,
    });
  }
  const gtoValue = n(input.gtoPrice) * n(input.gtoNum);
  prepress += gtoValue;
  if (gtoValue !== 0) {
    breakdown.push({
      key: 'gto',
      label: 'جيتو',
      group: 'prepress',
      value: round2(gtoValue),
      formula: `${n(input.gtoPrice)} × ${n(input.gtoNum)}`,
    });
  }
  [
    ['kleshi', 'كليشيه', input.kleshi],
    ['kalep', 'قالب', input.kalep],
  ].forEach(([key, label, v]) => {
    const value = n(v as number);
    prepress += value;
    if (value !== 0)
      breakdown.push({
        key: key as string,
        label: label as string,
        group: 'prepress',
        value: round2(value),
      });
  });

  // ── سعر القطعة: محمي من القسمة على صفر (الأصل لم يكن محمياً)
  const amount = n(input.requiredAmount);
  let unitPrice = 0;
  if (amount > 0) {
    unitPrice = running / amount;
  } else {
    warnings.push('الكمية المطلوبة صفر — لا يمكن حساب سعر القطعة');
  }

  if (colorMinApplied) {
    warnings.push(
      `عدد الكبسات ${kabsat} أقل من ${COLOR_MIN_KABSAT}؛ احتُسبت الألوان على ${COLOR_MIN_KABSAT} كبسة`,
    );
  }

  return {
    running: round2(running),
    prepress: round2(prepress),
    total: round2(running + prepress),
    unitPrice: Math.round(unitPrice * 100) / 100,
    colorMinApplied,
    colorKabsat,
    breakdown,
    warnings,
  };
}
