/**
 * أفضل تفصيل ممكن — بحث شامل بدل التخمين.
 *
 * الأنماط الثلاثة في `tafsel.ts` ثلاث حالات ثابتة منقولة عن Printer.exe.
 * هذا الملف لا يُخمّن: يبحث عن **أفضل قصّ مقصليّ ممكن** ويُثبته.
 *
 * ## لماذا «مقصليّ» (guillotine)
 * السكّين تقطع من حافة إلى حافة ولا تتوقّف في المنتصف. فأي ترصيف لا يمكن
 * تفكيكه إلى قصّات مستقيمة متتالية غير قابل للتنفيذ على الطاولة مهما كان
 * جميلاً على الورق. لذلك يبحث هذا الملف داخل المقصليّ وحده: كل نتيجة يعطيها
 * قابلة للقصّ فعلاً، ومعها ترتيب القصّات.
 *
 * ## لماذا ينتهي البحث سريعاً
 * حوافّ المساحة الباقية بعد أي قصّة ليست عشوائية: هي دائماً عند
 * `i·x + j·y` (مضاعفات ضلعَي القالب). تُسمّى *نقاط الشبكة*، وعددها عشرات.
 * فبدل بحث متّصل لا نهاية له، نبحث في شبكة منتهية صغيرة، ونُقرّب كل مساحة
 * إلى أقرب نقطة شبكة تحتها (الزائد عنها لا يتّسع لشيء أصلاً). الحالات تصير
 * |نقاط العرض| × |نقاط الطول| لا أكثر، وتُحفظ فلا تُحسب مرتين.
 *
 * النتيجة **لا تقلّ أبداً** عن أفضل الأنماط الثلاثة، لأن الأنماط الثلاثة
 * نفسها حالات خاصة داخل فضاء البحث.
 */

/** سقف يمنع التعليق على مُدخلات سخيفة (قالب 1 مم على لوح متر) */
const MAX_RASTER = 420;

/** خطّة القصّ: إمّا ملء متجانس، أو قصّة تقسم المساحة إلى اثنتين */
export type CutPlan =
  | { t: 'fill'; cols: number; rows: number; rotated: boolean }
  | { t: 'v' | 'h'; at: number; a: CutPlan; b: CutPlan };

export interface OptimalPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  rotated: boolean;
}

export interface OptimalTafselResult {
  /** عدد القطع — 0 إن لم يخرج شيء */
  tafsel: number;
  /** خطّة القصّ، أو null إن لم يخرج شيء */
  plan: CutPlan | null;
  /** السقف النظري: مساحة اللوح ÷ مساحة القالب. لا يمكن تجاوزه أبداً */
  upperBound: number;
  /** هل بلغ البحث السقف النظري؟ عندها لا وجود لأفضل منه، لا مقصليّاً ولا غيره */
  proven: boolean;
  /** عدد القصّات المستقيمة اللازمة لتنفيذ الخطّة */
  cuts: number;
  /** صار البحث أكبر من السقف فرُفض — تُستعمل الأنماط الثلاثة عندها */
  tooLarge: boolean;
  wastePercent: number;
  wasteExact: number;
}

const EPS = 1e-6;
const round6 = (v: number) => Math.round(v * 1e6) / 1e6;

/** كل القيم i·x + j·y التي لا تتجاوز L، مرتّبة — «نقاط الشبكة» */
function rasterPoints(x: number, y: number, L: number): number[] {
  const set = new Set<number>([0]);
  for (let i = 0; i * x <= L + EPS; i++) {
    for (let j = 0; i * x + j * y <= L + EPS; j++) {
      set.add(round6(i * x + j * y));
      if (set.size > MAX_RASTER) return [];
    }
  }
  return [...set].sort((a, b) => a - b);
}

/** أكبر نقطة شبكة لا تتجاوز v — الزائد عنها مساحة لا تتّسع لشيء */
function floorToRaster(points: number[], v: number): number {
  let lo = 0;
  let hi = points.length - 1;
  let best = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid] <= v + EPS) {
      best = points[mid];
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return best;
}

/**
 * أفضل عدد قطع يخرج من اللوح، مع خطّة القصّ.
 *
 * @param formX أحد ضلعي القالب (سم) — الترتيب لا يهمّ
 * @param formY الضلع الآخر
 * @param sheetX أحد ضلعي اللوح (سم)
 * @param sheetY الضلع الآخر
 */
export function computeOptimalTafsel(
  formX: number,
  formY: number,
  sheetX: number,
  sheetY: number,
): OptimalTafselResult {
  const empty: OptimalTafselResult = {
    tafsel: 0,
    plan: null,
    upperBound: 0,
    proven: false,
    cuts: 0,
    tooLarge: false,
    wastePercent: 100,
    wasteExact: 100,
  };
  if (!(formX > 0) || !(formY > 0) || !(sheetX > 0) || !(sheetY > 0)) return empty;

  const x = Math.min(formX, formY);
  const y = Math.max(formX, formY);
  const W = Math.min(sheetX, sheetY);
  const H = Math.max(sheetX, sheetY);

  const sheetArea = sheetX * sheetY;
  const formArea = formX * formY;
  const upperBound = Math.floor(round6(sheetArea / formArea));

  const RX = rasterPoints(x, y, W);
  const RY = rasterPoints(x, y, H);
  if (RX.length === 0 || RY.length === 0) return { ...empty, upperBound, tooLarge: true };

  const memo = new Map<string, { n: number; plan: CutPlan }>();

  /** w و h نقطتا شبكة دائماً — لذلك فضاء الحالات منتهٍ وصغير */
  function solve(w: number, h: number): { n: number; plan: CutPlan } {
    const key = `${w}|${h}`;
    const hit = memo.get(key);
    if (hit) return hit;

    // الملء المتجانس: بالوضع الأصلي أو مُداراً
    const aCols = Math.floor(round6(w / x));
    const aRows = Math.floor(round6(h / y));
    const bCols = Math.floor(round6(w / y));
    const bRows = Math.floor(round6(h / x));
    let best: { n: number; plan: CutPlan } =
      aCols * aRows >= bCols * bRows
        ? { n: aCols * aRows, plan: { t: 'fill', cols: aCols, rows: aRows, rotated: false } }
        : { n: bCols * bRows, plan: { t: 'fill', cols: bCols, rows: bRows, rotated: true } };

    // لا شيء يخرج ⇒ لا جدوى من القصّ
    if (w < x - EPS || h < x - EPS) {
      memo.set(key, best);
      return best;
    }

    // قصّة عمودية: يكفي تجربة النصف الأول، فالشطران متناظران
    for (const c of RX) {
      if (c < x - EPS) continue;
      if (c * 2 > w + EPS) break;
      const rest = floorToRaster(RX, round6(w - c));
      const a = solve(c, h);
      const b = solve(rest, h);
      if (a.n + b.n > best.n)
        best = { n: a.n + b.n, plan: { t: 'v', at: c, a: a.plan, b: b.plan } };
    }

    // قصّة أفقية
    for (const c of RY) {
      if (c < x - EPS) continue;
      if (c * 2 > h + EPS) break;
      const rest = floorToRaster(RY, round6(h - c));
      const a = solve(w, c);
      const b = solve(w, rest);
      if (a.n + b.n > best.n)
        best = { n: a.n + b.n, plan: { t: 'h', at: c, a: a.plan, b: b.plan } };
    }

    memo.set(key, best);
    return best;
  }

  const { n, plan } = solve(floorToRaster(RX, W), floorToRaster(RY, H));
  if (n <= 0) return { ...empty, upperBound };

  const wasteExact = ((sheetArea - n * formArea) * 100) / sheetArea;
  return {
    tafsel: n,
    plan,
    upperBound,
    proven: n >= upperBound,
    cuts: countCuts(plan),
    tooLarge: false,
    wastePercent: Math.trunc(wasteExact),
    wasteExact: Math.round(wasteExact * 100) / 100,
  };
}

/** عدد القصّات المستقيمة: كل عقدة قصّة واحدة، وكل ملء صفوفه وأعمدته */
export function countCuts(plan: CutPlan | null): number {
  if (!plan) return 0;
  if (plan.t === 'fill') {
    if (plan.cols * plan.rows === 0) return 0;
    return Math.max(0, plan.cols - 1) + Math.max(0, plan.rows - 1);
  }
  return 1 + countCuts(plan.a) + countCuts(plan.b);
}

/** يحوّل خطّة القصّ إلى مستطيلات بإحداثيات مطلقة — للرسم */
export function layoutOptimal(
  plan: CutPlan | null,
  formX: number,
  formY: number,
  sheetX: number,
  sheetY: number,
): OptimalPiece[] {
  const out: OptimalPiece[] = [];
  if (!plan) return out;
  const x = Math.min(formX, formY);
  const y = Math.max(formX, formY);

  const walk = (p: CutPlan, ox: number, oy: number, w: number, h: number) => {
    if (p.t === 'fill') {
      const pw = p.rotated ? y : x;
      const ph = p.rotated ? x : y;
      for (let i = 0; i < p.cols; i++)
        for (let j = 0; j < p.rows; j++)
          out.push({ x: ox + i * pw, y: oy + j * ph, w: pw, h: ph, rotated: p.rotated });
      return;
    }
    if (p.t === 'v') {
      walk(p.a, ox, oy, p.at, h);
      walk(p.b, ox + p.at, oy, w - p.at, h);
      return;
    }
    walk(p.a, ox, oy, w, p.at);
    walk(p.b, ox, oy + p.at, w, h - p.at);
  };

  walk(plan, 0, 0, Math.min(sheetX, sheetY), Math.max(sheetX, sheetY));
  return out;
}

/** قصّة مستقيمة واحدة على اللوح — للرسم بخط متقطّع */
export interface CutLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** رتبة القصّة: 0 للقصّة الأولى على اللوح كاملاً، ثم 1 داخل كل شطر… */
  depth: number;
}

/** قصّات الخطّة الكبرى (التي تفصل الكتل) — لا قصّات تفتيت الصفوف والأعمدة */
export function planCuts(
  plan: CutPlan | null,
  sheetX: number,
  sheetY: number,
): CutLine[] {
  const out: CutLine[] = [];
  if (!plan) return out;

  const walk = (p: CutPlan, ox: number, oy: number, w: number, h: number, depth: number) => {
    if (p.t === 'fill') return;
    if (p.t === 'v') {
      out.push({ x1: ox + p.at, y1: oy, x2: ox + p.at, y2: oy + h, depth });
      walk(p.a, ox, oy, p.at, h, depth + 1);
      walk(p.b, ox + p.at, oy, w - p.at, h, depth + 1);
      return;
    }
    out.push({ x1: ox, y1: oy + p.at, x2: ox + w, y2: oy + p.at, depth });
    walk(p.a, ox, oy, w, p.at, depth + 1);
    walk(p.b, ox, oy + p.at, w, h - p.at, depth + 1);
  };

  walk(plan, 0, 0, Math.min(sheetX, sheetY), Math.max(sheetX, sheetY), 0);
  return out;
}

/** وصف الخطّة بالعربية سطراً سطراً — «ماذا أفعل على الطاولة» */
export function describePlan(plan: CutPlan | null): string[] {
  const lines: string[] = [];
  if (!plan) return lines;

  const walk = (p: CutPlan, depth: number) => {
    const pad = '  '.repeat(depth);
    if (p.t === 'fill') {
      if (p.cols * p.rows === 0) {
        lines.push(`${pad}• الباقي هدر — لا يتّسع لقطعة`);
        return;
      }
      lines.push(
        `${pad}• ارصف ${p.cols}×${p.rows} = ${p.cols * p.rows} قطعة ` +
          (p.rotated ? '(مُدارة 90°)' : '(بالوضع الأصلي)'),
      );
      return;
    }
    lines.push(`${pad}• اقطع ${p.t === 'v' ? 'عمودياً' : 'أفقياً'} عند ${round6(p.at)} سم`);
    walk(p.a, depth + 1);
    walk(p.b, depth + 1);
  };

  walk(plan, 0);
  return lines;
}
