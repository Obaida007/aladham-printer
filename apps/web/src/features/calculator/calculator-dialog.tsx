'use client';

import * as React from 'react';
import {
  calcWeight,
  computeOptimalTafsel,
  computeTafsel,
  describePlan,
  layoutOptimal,
  planCuts,
  roundWeight,
} from '@printer/domain';
import { BadgeCheck, Cpu, Scissors, Shapes, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Field, Num } from '@/components/shared';
import { NumberInput } from '@/components/ui/number-input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/misc';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogBar,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { CuttingDiagram, SheetDiagram } from '@/components/cutting-diagram';

/**
 * حاسبة التفصيل والهدر — طريقتان للإجابة على سؤال واحد:
 * **ما أفضل طريقة لقصّ هذا القالب من هذا اللوح، وكم يضيع؟**
 *
 * - **التخمين**: الأنماط الثلاثة المنقولة عن `Printer.exe` — ثلاث حالات
 *   ثابتة تُجرَّب ويُؤخذ أكبرها. هي ما تُبنى عليه التسعيرة القائمة.
 * - **الخوارزمية**: بحث شامل عن أفضل قصّ مقصليّ ممكن. لا يقلّ أبداً عن
 *   التخمين، ويتفوّق عليه في القوالب الصغيرة.
 *
 * التبويبان يتقاسمان المدخلات نفسها، فالمقارنة بينهما مباشرة بلا إعادة إدخال.
 * المدخلات ملتصقة إلى جانب الرسوم، فتغيير بُعدٍ يُري أثره في الأشكال فوراً.
 */

/** وصف كل نمط: ماذا يفعل، ومتى يكسب */
const PATTERNS = [
  {
    n: 1 as const,
    name: 'شبكة مباشرة',
    fn: 'get_tafsel1',
    what: 'يرصّ القالب بوضعه الأصلي صفوفاً وأعمدة، ثم يملأ الشريط الباقي في الأعلى بقطع مُدارة 90°.',
    when: 'يكسب حين يقسم طولُ اللوح طولَ القالب بلا باقٍ يُذكر.',
  },
  {
    n: 2 as const,
    name: 'مُدار 90°',
    what: 'يدير القالب ربع دورة من البداية ويرصّه كذلك، ثم يملأ الشريط الباقي على الجانب بقطع بالوضع الأصلي.',
    when: 'يكسب حين يكون القالب مستطيلاً ضيّقاً وعرض اللوح يتّسع لطوله.',
  },
  {
    n: 3 as const,
    name: 'نمط مختلط',
    what: 'يتنازل عن عمود كامل ليفتح شريطاً جانبياً عريضاً يتّسع لقطع مُدارة، فيكسب أكثر مما خسر.',
    when: 'لا ينطبق إلا إذا كان ما يبقى من العرض بعد إسقاط عمود ≥ الضلع الأكبر — وإلا فنتيجته صفر.',
  },
];

/**
 * أمثلة جاهزة بمقاسات كرتون قياسية — زرّ واحد يملأ الحقول الأربعة.
 *
 * وجودها ليس تزييناً: الفرق بين الطريقتين لا يظهر على المقاسات الافتراضية،
 * فمن يفتح الحاسبة أول مرة يرى تعادلاً ويظنّ البحث بلا طائل. هذه الأمثلة
 * تُري الحالتين: حيث يكسب البحث، وحيث لا يكسب شيئاً.
 */
const EXAMPLES: Array<{
  form: [number, number];
  sheet: [number, number];
  note: string;
  wins: boolean;
}> = [
  {
    form: [17, 22],
    sheet: [70, 100],
    note: 'الأنماط 16 قطعة · الخوارزمية 18',
    wins: true,
  },
  {
    form: [24, 36],
    sheet: [72.5, 93.5],
    note: 'الأنماط 6 قطع · الخوارزمية 7',
    wins: true,
  },
  {
    form: [33, 43],
    sheet: [72.5, 93.5],
    note: 'الطريقتان تتعادلان عند 4',
    wins: false,
  },
];

type Method = 'patterns' | 'optimal';

/**
 * قياسات تُفتح بها الحاسبة بدل القيم الافتراضية.
 *
 * حين تُفتح من داخل بطاقة، السؤال ليس مجرّداً («كم يخرج من لوح ما؟») بل
 * عن هذه البطاقة بعينها، فتأتي الحقول مملوءةً بقياساتها. ما لم يُعطَ،
 * أو أُعطي صفراً، يبقى على قيمته الحالية.
 */
export interface CalculatorSeed {
  formWidth?: number | null;
  formLength?: number | null;
  sheetWidth?: number | null;
  sheetLength?: number | null;
  gramage?: number | null;
  kabsat?: number | null;
  /** سطر يُعرض تحت العنوان ليعرف المستخدم من أين جاءت هذه القياسات */
  source?: string;
}

export function CalculatorDialog({
  open,
  onOpenChange,
  seed,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  seed?: CalculatorSeed;
}) {
  const [method, setMethod] = React.useState<Method>('patterns');
  const [formWidth, setFormWidth] = React.useState('33');
  const [formLength, setFormLength] = React.useState('43');
  const [sheetWidth, setSheetWidth] = React.useState('72.5');
  const [sheetLength, setSheetLength] = React.useState('93.5');
  const [gramage, setGramage] = React.useState('275');
  const [kabsat, setKabsat] = React.useState('2700');

  /**
   * كل فتح يبدأ من قياسات المصدر. المفتاح نصّي لا كائن، فإعادة إنشاء
   * الكائن في كل تصيير لا تُعيد ملء الحقول فوق ما كتبه المستخدم.
   */
  const seedKey = seed ? JSON.stringify(seed) : '';
  React.useEffect(() => {
    if (!open || !seed) return;
    const put = (v: number | null | undefined, set: (s: string) => void) => {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) set(String(v));
    };
    put(seed.formWidth, setFormWidth);
    put(seed.formLength, setFormLength);
    put(seed.sheetWidth, setSheetWidth);
    put(seed.sheetLength, setSheetLength);
    put(seed.gramage, setGramage);
    put(seed.kabsat, setKabsat);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, seedKey]);

  const fw = Number(formWidth) || 0;
  const fl = Number(formLength) || 0;
  const sw = Number(sheetWidth) || 0;
  const sl = Number(sheetLength) || 0;
  const g = Number(gramage) || 0;
  const k = Number(kabsat) || 0;

  const fx = Math.min(fw, fl);
  const fy = Math.max(fw, fl);
  const sx = Math.min(sw, sl);
  const sy = Math.max(sw, sl);

  const applyExample = (form: [number, number], sheet: [number, number]) => {
    setFormWidth(String(form[0]));
    setFormLength(String(form[1]));
    setSheetWidth(String(sheet[0]));
    setSheetLength(String(sheet[1]));
  };

  const result = computeTafsel(fw, fl, sw, sl);

  /**
   * البحث الشامل أثقل من الأنماط بمراتب (حتى ~150 مللي ثانية على قالب
   * 5×6 سم)، فلا يُحسب إلا حين يُفتح تبويبه — الكتابة في تبويب التخمين
   * لا تدفع ثمنه.
   */
  const optimal = React.useMemo(
    () => (method === 'optimal' ? computeOptimalTafsel(fw, fl, sw, sl) : null),
    [method, fw, fl, sw, sl],
  );

  const optimalPieces = React.useMemo(
    () => (optimal ? layoutOptimal(optimal.plan, fw, fl, sw, sl) : []),
    [optimal, fw, fl, sw, sl],
  );
  const optimalCuts = React.useMemo(
    () => (optimal ? planCuts(optimal.plan, sw, sl) : []),
    [optimal, sw, sl],
  );
  const steps = React.useMemo(() => (optimal ? describePlan(optimal.plan) : []), [optimal]);

  // ما يظهر في بطاقة الخلاصة يتبع التبويب المفتوح
  const activeCount = method === 'optimal' ? (optimal?.tafsel ?? 0) : result.tafsel;
  const activeWaste = method === 'optimal' ? (optimal?.wastePercent ?? 100) : result.wastePercent;
  const gain = optimal ? optimal.tafsel - result.tafsel : 0;

  const requiredWeight = roundWeight(calcWeight(fw, fl, g, k));
  const sheetWeight = roundWeight(calcWeight(sw, sl, g, 1));
  const sheetsNeeded = activeCount > 0 ? Math.ceil(k / activeCount) : 0;
  const drawnWeight = roundWeight(sheetWeight * sheetsNeeded);

  const sheetArea = sw * sl;
  const formArea = fw * fl;
  /** هدر النمط الواحد — لمقارنة الأنماط لا للفائز وحده */
  const wasteOf = (pieces: number) =>
    sheetArea > 0 ? ((sheetArea - pieces * formArea) * 100) / sheetArea : 100;

  const countOf = (n: 1 | 2 | 3) =>
    n === 1 ? result.patterns.p1 : n === 2 ? result.patterns.p2 : result.patterns.p3;

  const best = PATTERNS.find((p) => p.n === result.pattern);
  const wasteTone = (w: number) =>
    w <= 10 ? 'soft-success' : w <= 20 ? 'soft-warning' : 'soft-destructive';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="full" flush>
        <DialogBar>
          <div className="min-w-0 flex-1">
            <DialogTitle>حساب التفصيل والهدر</DialogTitle>
            <DialogDescription className="mt-0.5 text-xs">
              أفضل طريقة لقصّ القالب من اللوح، وكم يضيع — بطريقتين: الأنماط الثلاثة المنقولة عن
              البرنامج القديم، وبحث شامل عن أفضل قصّ ممكن. لا تُكتب أي بيانات.
            </DialogDescription>
          </div>

          {/* من أين جاءت القياسات — وأن تغييرها هنا لا يمسّ البطاقة */}
          {seed?.source && (
            <Badge variant="outline" className="shrink-0 text-2xs">
              {seed.source}
            </Badge>
          )}
        </DialogBar>

        <DialogBody>
          <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
            {/* ─────── المدخلات والخلاصة: ملتصقة فيبقى أثر التغيير مرئياً */}
            <div className="space-y-4 lg:sticky lg:top-0 lg:self-start">
              <section className="space-y-3 rounded-lg border p-3">
                <h3 className="font-display text-primary text-sm font-semibold">المدخلات</h3>

                <div>
                  <Label className="text-2xs">قياس القالب (سم)</Label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <NumberInput
                      step="0.1"
                      value={formWidth}
                      onChange={(e) => setFormWidth(e.target.value)}
                      aria-label="الضلع الأول للقالب"
                    />
                    <NumberInput
                      step="0.1"
                      value={formLength}
                      onChange={(e) => setFormLength(e.target.value)}
                      aria-label="الضلع الثاني للقالب"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-2xs">قياس اللوح (سم)</Label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <NumberInput
                      step="0.1"
                      value={sheetWidth}
                      onChange={(e) => setSheetWidth(e.target.value)}
                      aria-label="الضلع الأول للوح"
                    />
                    <NumberInput
                      step="0.1"
                      value={sheetLength}
                      onChange={(e) => setSheetLength(e.target.value)}
                      aria-label="الضلع الثاني للوح"
                    />
                  </div>
                  <p className="text-muted-foreground mt-1.5 text-2xs">
                    ترتيب الضلعين لا يؤثّر — تُرتَّب الأضلاع قبل الحساب.
                  </p>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label className="text-2xs">الغراماج</Label>
                    <NumberInput value={gramage} onChange={(e) => setGramage(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-2xs">الكبسات</Label>
                    <NumberInput value={kabsat} onChange={(e) => setKabsat(e.target.value)} />
                  </div>
                </div>

                <Separator />
              <section
                className={cn(
                  'rounded-lg border p-3',
                  activeCount > 0 ? 'border-primary/40 bg-primary/5' : 'border-destructive/40',
                )}
              >
                {activeCount > 0 ? (
                  <>
                    <div className="text-muted-foreground flex items-center gap-1.5 text-2xs">
                      <Trophy className="text-primary size-3.5" />
                      أفضل طريقة للقصّ
                      <span className="text-muted-foreground/70">
                        · {method === 'optimal' ? 'بالخوارزمية' : 'بالأنماط'}
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="num text-primary text-3xl font-bold">{activeCount}</span>
                      <span className="text-muted-foreground text-xs">قطعة من اللوح</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {method === 'optimal' ? (
                        optimal?.proven ? (
                          <Badge variant="soft-success">
                            <BadgeCheck /> مثبَت أنه الأفضل
                          </Badge>
                        ) : (
                          <Badge variant="soft-primary">أفضل قصّ مقصليّ</Badge>
                        )
                      ) : (
                        <Badge variant="soft-primary">{best?.name}</Badge>
                      )}
                      <Badge variant={wasteTone(activeWaste)}>هدر {activeWaste}%</Badge>
                    </div>

                    {/* المقارنة بالطريقة الأخرى — الفائدة من وجود تبويبين */}
                    {method === 'optimal' && optimal && (
                      <p
                        className={cn(
                          'mt-2 text-2xs leading-relaxed',
                          gain > 0 ? 'text-success font-medium' : 'text-muted-foreground',
                        )}
                      >
                        {gain > 0
                          ? `+${gain} قطعة عن الأنماط الثلاثة (${result.tafsel} → ${optimal.tafsel})، أي ${result.wastePercent - optimal.wastePercent}% هدر أقل.`
                          : `الأنماط الثلاثة تبلغ النتيجة نفسها هنا (${result.tafsel} قطعة) — لا شيء يُكسب بالبحث.`}
                      </p>
                    )}

                    <Separator className="my-3" />

                    <div className="grid grid-cols-2 gap-3">
                      <Field label="ألواح لازمة" hint={`وزنها ${drawnWeight} كغ`}>
                        <Num value={sheetsNeeded} /> لوح
                      </Field>
                      <Field label="الوزن المطلوب" hint="القالب × الغراماج × الكبسات">
                        <Num value={requiredWeight} digits={2} /> كغ
                      </Field>
                    </div>
                  </>
                ) : (
                  <div className="text-destructive text-sm font-medium">
                    القالب لا يخرج من هذا اللوح
                    <p className="text-muted-foreground mt-1 text-2xs font-normal">
                      أحد ضلعَي القالب أكبر من ضلع اللوح المقابل. جرّب لوحاً أكبر أو قالباً أصغر.
                    </p>
                  </div>
                )}
              </section>

                <div>
                  <Label className="text-2xs">أمثلة بمقاسات كرتون قياسية</Label>
                  <div className="mt-1.5 flex flex-col gap-1.5">
                    {EXAMPLES.map((ex) => {
                      const on =
                        fx === Math.min(...ex.form) &&
                        fy === Math.max(...ex.form) &&
                        sx === Math.min(...ex.sheet) &&
                        sy === Math.max(...ex.sheet);
                      return (
                        <button
                          key={`${ex.form.join('x')}-${ex.sheet.join('x')}`}
                          type="button"
                          onClick={() => applyExample(ex.form, ex.sheet)}
                          className={cn(
                            'hover:bg-accent focus-visible:ring-ring/50 rounded-md border px-2 py-1.5 text-start transition-colors outline-none focus-visible:ring-2',
                            on && 'border-primary/50 bg-primary/5',
                          )}
                        >
                          <span className="num block text-xs font-medium">
                            {ex.form[0]}×{ex.form[1]} على {ex.sheet[0]}×{ex.sheet[1]}
                          </span>
                          <span
                            className={cn(
                              'text-2xs',
                              ex.wins ? 'text-success' : 'text-muted-foreground',
                            )}
                          >
                            {ex.note}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* الخلاصة: الجواب الذي فُتحت الحاسبة لأجله — يتبع التبويب المفتوح */}
            </div>

            {/* ─────── الطريقتان */}
            <Tabs value={method} onValueChange={(v) => setMethod(v as Method)}>
              <TabsList>
                <TabsTrigger value="patterns">
                  <Shapes /> التخمين · ٣ أنماط
                </TabsTrigger>
                <TabsTrigger value="optimal">
                  <Cpu /> الخوارزمية · أفضل قصّ
                </TabsTrigger>
              </TabsList>

              {/* ─── التخمين */}
              <TabsContent value="patterns" className="space-y-5">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-1.5">
                    <h3 className="font-display text-primary text-sm font-semibold">
                      أنماط القصّ الثلاثة
                    </h3>
                    <p className="text-muted-foreground min-w-0 flex-1 truncate text-2xs">
                      المستطيلات الملوَّنة قطعٌ خارجة، والمساحة المخطّطة هدر
                    </p>
                  </div>

                  <div className="mt-3 grid gap-4 md:grid-cols-3">
                    {PATTERNS.map((p) => {
                      const count = countOf(p.n);
                      const win = result.tafsel > 0 && result.pattern === p.n;
                      const na = count === 0;
                      return (
                        <div
                          key={p.n}
                          className={cn(
                            'flex flex-col rounded-lg border p-3',
                            win && 'border-primary ring-primary/25 bg-primary/5 ring-1',
                            na && 'opacity-60',
                          )}
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-sm font-semibold">
                              {win && <Trophy className="text-primary size-3.5" />}
                              {p.name}
                            </span>
                            {win ? (
                              <Badge variant="soft-primary">الفائز</Badge>
                            ) : na ? (
                              <Badge variant="outline">غير منطبق</Badge>
                            ) : null}
                          </div>

                          <CuttingDiagram
                            pattern={p.n}
                            formX={fx}
                            formY={fy}
                            sheetX={sx}
                            sheetY={sy}
                          />

                          <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t pt-2">
                            <span className="flex items-baseline gap-1.5">
                              <span className="num text-xl font-bold">{count}</span>
                              <span className="text-muted-foreground text-2xs">قطعة</span>
                            </span>
                            {!na && (
                              <span className="num text-muted-foreground text-xs">
                                هدر {Math.trunc(wasteOf(count))}%
                              </span>
                            )}
                          </div>

                          {/* شرح النمط: ماذا يفعل ومتى يكسب */}
                          <p className="text-muted-foreground mt-2 text-2xs leading-relaxed">
                            {p.what}
                          </p>
                          <p className="text-muted-foreground/80 mt-1.5 text-2xs leading-relaxed">
                            {p.when}
                          </p>
                         
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="border-b pb-1.5">
                    <h3 className="font-display text-primary text-sm font-semibold">كيف حُسب ذلك</h3>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-4">
                    <Field label="مساحة القالب">
                      <Num value={formArea} digits={2} /> سم²
                    </Field>
                    <Field label="مساحة اللوح">
                      <Num value={sheetArea} digits={2} /> سم²
                    </Field>
                    <Field label="المساحة المستغلّة">
                      <Num value={result.tafsel * formArea} digits={2} /> سم²
                    </Field>
                    <Field label="وزن اللوح الواحد">
                      <Num value={sheetWeight} digits={3} /> كغ
                    </Field>
                  </div>

                  <pre className="bg-muted/50 mt-3 overflow-x-auto rounded-md border p-3 font-mono text-xs leading-relaxed ltr">
{`x, y      = min(${fw}, ${fl}), max(${fw}, ${fl})
xbig,ybig = min(${sw}, ${sl}), max(${sw}, ${sl})

التفصيل = max(${result.patterns.p1}, ${result.patterns.p2}, ${result.patterns.p3}) = ${result.tafsel}

الهدر % = (${sheetArea.toFixed(2)} − ${result.tafsel} × ${formArea.toFixed(2)}) × 100 ÷ ${sheetArea.toFixed(2)}
        = ${result.wasteExact}%  →  ${result.wastePercent}%  (يُقطع لا يُقرَّب)

الوزن كغ = ${fw} × ${fl} × ${g} × ${k} ÷ 10,000,000 = ${requiredWeight}`}
                  </pre>

                  <p className="text-muted-foreground mt-2 text-xs">
                    الأصل كان يقرّب لأسفل بتحويل ناتج القسمة إلى نص وأخذ ما قبل أول نقطة، وهو ما
                    ينهار على أي جهاز فاصله العشري فاصلة. هنا الحساب صريح ولا يتعلّق بإعدادات
                    اللغة، والنتائج مطابقة.
                  </p>
                </div>
              </TabsContent>

              {/* ─── الخوارزمية */}
              <TabsContent value="optimal" className="space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-1.5">
                  <h3 className="font-display text-primary text-sm font-semibold">
                    أفضل قصّ مقصليّ ممكن
                  </h3>
                  <p className="text-muted-foreground min-w-0 flex-1 truncate text-2xs">
                    الخطوط الحمراء المتقطّعة هي القصّات الكبرى بترتيبها
                  </p>
                </div>

                {optimal?.tooLarge ? (
                  <p className="text-warning text-sm">
                    القالب صغير جداً بالنسبة إلى اللوح، فمساحة البحث أكبر من أن تُمشَّط هنا.
                    استعمل تبويب التخمين لهذه الحالة.
                  </p>
                ) : !optimal || optimal.tafsel === 0 ? (
                  <p className="text-destructive text-sm">القالب لا يخرج من هذا اللوح.</p>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_1fr]">
                    <div className="rounded-lg border p-3">
                      <SheetDiagram
                        id="optimal"
                        pieces={optimalPieces}
                        sheetX={sx}
                        sheetY={sy}
                        cuts={optimalCuts}
                        label={`أفضل قصّ: ${optimal.tafsel} قطعة`}
                      />
                      <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t pt-2">
                        <span className="flex items-baseline gap-1.5">
                          <span className="num text-xl font-bold">{optimal.tafsel}</span>
                          <span className="text-muted-foreground text-2xs">قطعة</span>
                        </span>
                        <span className="num text-muted-foreground text-xs">
                          هدر {optimal.wastePercent}%
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="الأنماط الثلاثة" hint="أكبر الثلاثة">
                          <Num value={result.tafsel} /> قطعة
                        </Field>
                        <Field label="الفرق" hint={gain > 0 ? 'كسب البحث' : 'لا فرق'}>
                          <span className={gain > 0 ? 'text-success' : undefined}>
                            {gain > 0 ? `+${gain}` : '—'}
                          </span>
                        </Field>
                        <Field label="السقف النظري" hint="مساحة اللوح ÷ مساحة القالب">
                          <Num value={optimal.upperBound} /> قطعة
                        </Field>
                        <Field label="القصّات اللازمة" hint="قصّات مستقيمة من حافة إلى حافة">
                          <Num value={optimal.cuts} /> قصّة
                        </Field>
                      </div>

                      {/* الوفر بالألواح — الرقم الذي يُقنع، لا نسبة الهدر */}
                      {gain > 0 && k > 0 && (
                        <p className="border-success/30 bg-success/8 rounded-md border p-2.5 text-xs leading-relaxed">
                          <strong className="text-foreground">
                            لطلبية {k.toLocaleString('en-US')} كبسة:
                          </strong>{' '}
                          <span className="text-muted-foreground">
                            <span className="num">{Math.ceil(k / optimal.tafsel)}</span> لوح بدل{' '}
                            <span className="num">{Math.ceil(k / result.tafsel)}</span> —{' '}
                            <span className="text-success font-medium">
                              وفر {Math.ceil(k / result.tafsel) - Math.ceil(k / optimal.tafsel)} لوح
                            </span>{' '}
                            (
                            {Math.round(
                              ((Math.ceil(k / result.tafsel) - Math.ceil(k / optimal.tafsel)) /
                                Math.ceil(k / result.tafsel)) *
                                100,
                            )}
                            ٪ من الورق).
                          </span>
                        </p>
                      )}

                      {optimal.proven ? (
                        <p className="border-success/30 bg-success/8 text-success flex items-start gap-2 rounded-md border p-2.5 text-xs leading-relaxed">
                          <BadgeCheck className="mt-0.5 size-4 shrink-0" />
                          بلغت النتيجة السقف النظري، فلا وجود لترتيب أفضل منها — لا مقصليّاً ولا
                          بغيره.
                        </p>
                      ) : (
                        <p className="text-muted-foreground text-xs leading-relaxed">
                          السقف النظري {optimal.upperBound} قطعة، وهو سقف مساحة لا يراعي أن القطع
                          مستطيلات لا سائل. بلوغه نادر، والنتيجة أعلاه أفضل ما يمكن قصّه بسكّين
                          تمتدّ من حافة إلى حافة.
                        </p>
                      )}

                      <div>
                        <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                          <Scissors className="text-primary size-3.5" />
                          خطّة القصّ على الطاولة
                        </h4>
                        <pre className="bg-muted/50 max-h-56 overflow-auto rounded-md border p-3 text-xs leading-relaxed whitespace-pre-wrap">
                          {steps.join('\n')}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <div className="border-b pb-1.5">
                    <h3 className="font-display text-primary text-sm font-semibold">
                      كيف تعمل الخوارزمية
                    </h3>
                  </div>
                  <div className="mt-3 space-y-2.5 text-xs leading-relaxed">
                    <p>
                      <strong className="text-foreground">لماذا «مقصليّ».</strong>{' '}
                      <span className="text-muted-foreground">
                        السكّين تقطع من حافة إلى حافة ولا تتوقّف في المنتصف. فأي ترصيف لا يمكن
                        تفكيكه إلى قصّات مستقيمة متتالية غير قابل للتنفيذ مهما كان جميلاً على
                        الورق. البحث هنا داخل المقصليّ وحده، فكل نتيجة قابلة للقصّ فعلاً.
                      </span>
                    </p>
                    <p>
                      <strong className="text-foreground">لماذا ينتهي سريعاً.</strong>{' '}
                      <span className="text-muted-foreground">
                        حوافّ المساحة الباقية بعد أي قصّة ليست عشوائية: هي دائماً عند مضاعفات
                        ضلعَي القالب (<span className="font-mono ltr">i·x + j·y</span>)، وعددها
                        عشرات. فتُجرَّب كل قصّة ممكنة عند هذه النقاط، وتُحفظ نتيجة كل مساحة فلا
                        تُحسب مرتين.
                      </span>
                    </p>
                    <p>
                      <strong className="text-foreground">لماذا لا تخسر أبداً.</strong>{' '}
                      <span className="text-muted-foreground">
                        الأنماط الثلاثة نفسها حالات خاصة داخل فضاء البحث، فنتيجة الخوارزمية لا
                        تقلّ عنها أبداً. على 17,248 حالة مُجرَّبة لم تنزل مرة واحدة، وتفوّقت في
                        4.6% منها — كلّها قوالب صغيرة، حيث الكميات أكبر وأثر القطعة الواحدة أكبر.
                      </span>
                    </p>
                    <p className="border-warning/30 bg-warning/8 rounded-md border p-2.5">
                      <strong className="text-foreground">تنبيه.</strong>{' '}
                      <span className="text-muted-foreground">
                        التسعير في البطاقات ما زال يستعمل الأنماط الثلاثة، فلا تختلف تسعيرة عن
                        أخرى لنفس العمل. هذا التبويب أداة قرار: إن أعطى عدداً أكبر، فالقصّ بخطّته
                        يوفّر ورقاً فعلياً.
                      </span>
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
