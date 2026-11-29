/**
 * خوارزميات التفصيل — نقل حرفي من Myclass.get_tafsel1/2/3 في Printer.exe
 * مع إصلاح العطل الوحيد: الأصل كان يقرّب لأسفل بحيلة نصّية
 * ((xbig / x).ToString() ثم أخذ ما قبل أول نقطة) وهي تنهار على أي جهاز
 * فاصله العشري فاصلة. هنا نستخدم حساباً صريحاً يعطي النتيجة نفسها بلا تعلّق باللغة.
 */

/**
 * القسمة مع التقريب لأسفل، مطابقة لسلوك الأصل.
 *
 * الأصل كان يستخدم float (دقة مفردة) ثم يحوّله إلى نص، وتحويل float إلى نص
 * في .NET يقرّب إلى 7 أرقام معنوية. لذلك 2.9999999 تصبح "3" ويخرج التفصيل 3 لا 2.
 * نُحاكي ذلك بتقريب ناتج القسمة إلى 7 أرقام معنوية قبل الاقتطاع، فتبقى النتائج
 * مطابقة للأصل حرفياً في كل الحالات.
 */
export function floorDiv(a: number, b: number): number {
  if (!isFinite(a) || !isFinite(b) || b === 0) return 0;
  const q = a / b;
  if (!isFinite(q) || q < 0) return 0;
  // تقريب إلى 7 أرقام معنوية (سلوك float.ToString() في .NET)
  const rounded = Number(q.toPrecision(7));
  return Math.floor(rounded);
}

/** مستطيل مرتَّب الأضلاع: x = الضلع الأصغر، y = الضلع الأكبر */
export interface Sides {
  x: number;
  y: number;
}

/** يرتّب ضلعي المستطيل تصاعدياً — البرنامج الأصلي يفعل هذا قبل أي حساب */
export function orderSides(a: number, b: number): Sides {
  return a > b ? { x: b, y: a } : { x: a, y: b };
}

/** النمط الأول: شبكة مباشرة بلا تدوير، ثم شريط متبقٍّ يُملأ بقطع مُدارة */
export function getTafsel1(x: number, y: number, xbig: number, ybig: number): number {
  const colsA = floorDiv(xbig, x);
  const rowsA = floorDiv(ybig, y);
  const base = colsA * rowsA;

  const remaining = ybig - rowsA * y;
  const colsB = floorDiv(xbig, y);
  const rowsB = floorDiv(remaining, x);

  return base + colsB * rowsB;
}

/** النمط الثاني: نفس الفكرة بعد تدوير القالب 90° من البداية */
export function getTafsel2(x: number, y: number, xbig: number, ybig: number): number {
  const colsA = floorDiv(ybig, x);
  const rowsA = floorDiv(xbig, y);
  const base = colsA * rowsA;

  const remaining = xbig - rowsA * y;
  const colsB = floorDiv(ybig, y);
  const rowsB = floorDiv(remaining, x);

  return base + colsB * rowsB;
}

/** النمط الثالث: يتنازل عن عمود كامل ليفتح شريطاً جانبياً. يُرجع 0 إن لم يتحقق الشرط */
export function getTafsel3(x: number, y: number, xbig: number, ybig: number): number {
  let cols = floorDiv(xbig, x);
  const rows = floorDiv(ybig, y);

  if (cols <= 0 || xbig - (cols - 1) * x < y) return 0;

  cols -= 1;
  let result = cols * rows;
  result += floorDiv(ybig, x);

  // الأصل: xbig -= xbig - cols * x  ⇒  xbig = cols * x
  const xbig2 = cols * x;
  const ybig2 = ybig - rows * y;

  result += floorDiv(xbig2, y) * floorDiv(ybig2, x);
  return result;
}

export interface TafselResult {
  /** عدد القطع الخارجة من اللوح الواحد */
  tafsel: number;
  /** النمط الفائز: 1 أو 2 أو 3، و0 إذا لم يخرج شيء */
  pattern: 0 | 1 | 2 | 3;
  /** نتيجة كل نمط على حدة — للعرض في الواجهة */
  patterns: { p1: number; p2: number; p3: number };
  /** نسبة الهدر مقطوعة إلى عدد صحيح، مطابقة للأصل */
  wastePercent: number;
  /** نسبة الهدر الحقيقية بكسورها — معلومة إضافية لم تكن في الأصل */
  wasteExact: number;
}

/**
 * التفصيل = max(النمط1, النمط2, النمط3) — تماماً كما في كل شاشة في البرنامج الأصلي.
 * @param formX أحد ضلعي القالب (سم)
 * @param formY الضلع الآخر للقالب (سم)
 * @param sheetX أحد ضلعي اللوح (سم)
 * @param sheetY الضلع الآخر للوح (سم)
 */
export function computeTafsel(
  formX: number,
  formY: number,
  sheetX: number,
  sheetY: number,
): TafselResult {
  const empty: TafselResult = {
    tafsel: 0,
    pattern: 0,
    patterns: { p1: 0, p2: 0, p3: 0 },
    wastePercent: 100,
    wasteExact: 100,
  };
  if (!(formX > 0) || !(formY > 0) || !(sheetX > 0) || !(sheetY > 0)) return empty;

  const form = orderSides(formX, formY);
  const sheet = orderSides(sheetX, sheetY);

  const p1 = getTafsel1(form.x, form.y, sheet.x, sheet.y);
  const p2 = getTafsel2(form.x, form.y, sheet.x, sheet.y);
  const p3 = getTafsel3(form.x, form.y, sheet.x, sheet.y);

  const tafsel = Math.max(p1, p2, p3);
  let pattern: 0 | 1 | 2 | 3 = 0;
  if (tafsel > 0) pattern = p1 === tafsel ? 1 : p2 === tafsel ? 2 : 3;

  const sheetArea = sheetX * sheetY;
  const formArea = formX * formY;
  const wasteExact = ((sheetArea - tafsel * formArea) * 100) / sheetArea;

  return {
    tafsel,
    pattern,
    patterns: { p1, p2, p3 },
    // الأصل يقتطع ولا يقرّب: 16.27% تُعرض 16
    wastePercent: Math.trunc(wasteExact),
    wasteExact: Math.round(wasteExact * 100) / 100,
  };
}
