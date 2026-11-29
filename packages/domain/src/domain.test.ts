import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTafsel,
  getTafsel1,
  getTafsel2,
  getTafsel3,
  calcWeight,
  roundWeight,
  calcKabsat,
  balanceCard,
  suggestSheets,
  calcPrice,
  parseColorCount,
  splitParcels,
  deliveryStatus,
} from './index.ts';

/**
 * القيم المرجعية مأخوذة من قاعدة بيانات Printer.mdf الحقيقية،
 * وتم التحقق منها أيضاً بتشغيل البرنامج الأصلي نفسه.
 */

test('التفصيل — البطاقة 29: لوح 72.5×93.5 وقالب 33×43 ⇒ 4 قطع', () => {
  const r = computeTafsel(33, 43, 72.5, 93.5);
  assert.equal(r.tafsel, 4);
  assert.equal(r.pattern, 1, 'النمط الأول هو الفائز');
  assert.equal(r.patterns.p1, 4);
  assert.equal(r.patterns.p2, 2);
  assert.equal(r.patterns.p3, 0, 'النمط الثالث لم يتحقق شرطه');
});

test('الهدر — البطاقة 29 ⇒ 16% (مقطوعة لا مقرّبة من 16.27)', () => {
  const r = computeTafsel(33, 43, 72.5, 93.5);
  assert.equal(r.wastePercent, 16);
  assert.equal(r.wasteExact, 16.27);
});

test('ترتيب الأضلاع لا يغيّر النتيجة', () => {
  const a = computeTafsel(33, 43, 72.5, 93.5);
  const b = computeTafsel(43, 33, 93.5, 72.5);
  assert.equal(a.tafsel, b.tafsel);
  assert.equal(a.wastePercent, b.wastePercent);
});

test('الأنماط الثلاثة منفردة', () => {
  assert.equal(getTafsel1(33, 43, 72.5, 93.5), 4);
  assert.equal(getTafsel2(33, 43, 72.5, 93.5), 2);
  assert.equal(getTafsel3(33, 43, 72.5, 93.5), 0);
});

test('التفصيل صفر عند قالب أكبر من اللوح', () => {
  const r = computeTafsel(100, 120, 72.5, 93.5);
  assert.equal(r.tafsel, 0);
});

test('الوزن — البطاقة 29: 43×33×275×2700 ÷ 10,000,000 = 105.36 كغ', () => {
  const w = calcWeight(43, 33, 275, 2700);
  assert.equal(roundWeight(w), 105.36);
});

test('الكبسات — البطاقة 35: 10,000 ÷ 4 + 200 = 2,700', () => {
  assert.equal(calcKabsat({ kind: 'ORDER', amount: 10000, repeat: 4 }), 2700);
});

test('الكبسات — دفاتر: (الكمية × التقاطيع) ÷ التكرار + 25', () => {
  assert.equal(calcKabsat({ kind: 'BOOK', amount: 1000, repeat: 4, takem: 8 }), 2025);
});

test('الكبسات — نشرة: الكمية ÷ التكرار + 50', () => {
  assert.equal(calcKabsat({ kind: 'NSHRA', amount: 10000, repeat: 4 }), 2550);
});

test('توازن البطاقة 35: 200×4 + 475×4 = 2,700 ⇒ الباقي صفر', () => {
  const r = balanceCard(2700, [
    { sheets: 200, tafsel: 4 },
    { sheets: 475, tafsel: 4 },
  ]);
  assert.equal(r.covered, 2700);
  assert.equal(r.remaining, 0);
  assert.equal(r.balanced, true);
});

test('تحذير عند خروج الباقي عن السماحية ±10', () => {
  const r = balanceCard(2700, [{ sheets: 100, tafsel: 4 }]);
  assert.equal(r.remaining, 2300);
  assert.equal(r.balanced, false);
  assert.equal(r.warning, 'العدد لا يساوي العدد المطلوب');
});

test('العدد المقترح = min(الباقي ÷ التفصيل, المتوفر)', () => {
  assert.equal(suggestSheets(2700, 4, 1000), 675);
  assert.equal(suggestSheets(2700, 4, 200), 200, 'يُحدّ بالمتوفر في المخزن');
  assert.equal(suggestSheets(2700, 0, 1000), 0, 'تفصيل صفر لا ينهار');
});

test('عدد الألوان يُقرأ من أول حرف في النص', () => {
  assert.equal(parseColorCount('4 نيتبنيب يبيباتيب'), 4);
  assert.equal(parseColorCount('1 اسود'), 1);
  assert.equal(parseColorCount('اسود'), null, 'نص يبدأ بحرف ⇒ لا رقم');
  assert.equal(parseColorCount(''), null);
});

test('التسعير — الحد الأدنى المخفي 1000 كبسة للألوان', () => {
  const small = calcPrice({ kabsat: 500, requiredAmount: 1000, color1: '4 ألوان', colorPrice1: 10 });
  // 4 × 10 × 1000 ÷ 1000 = 40 (لا 20 كما لو حُسبت على 500)
  assert.equal(small.running, 40);
  assert.equal(small.colorMinApplied, true);
  assert.equal(small.colorKabsat, 1000);
});

test('التسعير — الوجهين يضاعف UV', () => {
  const one = calcPrice({ kabsat: 2000, requiredAmount: 1000, uv: 1, uvPrice: 0.5 });
  const both = calcPrice({ kabsat: 2000, requiredAmount: 1000, uv: 3, uvPrice: 0.5 });
  assert.equal(one.running, 1000);
  assert.equal(both.running, 2000);
});

test('التسعير — التحضير مستثنى من سعر القطعة', () => {
  const r = calcPrice({
    kabsat: 2000,
    requiredAmount: 1000,
    uv: 1,
    uvPrice: 1,
    kleshi: 5000,
    kalep: 3000,
  });
  assert.equal(r.running, 2000);
  assert.equal(r.prepress, 8000);
  assert.equal(r.total, 10000);
  assert.equal(r.unitPrice, 2, 'التشغيل ÷ الكمية فقط');
});

test('التسعير — الورق بالوزن أو بعدد الألواح', () => {
  const byWeight = calcPrice({
    kabsat: 1000,
    requiredAmount: 1000,
    lines: [{ salePrice: 100, sheets: 200, weight: 50, byWeight: true }],
  });
  const bySheets = calcPrice({
    kabsat: 1000,
    requiredAmount: 1000,
    lines: [{ salePrice: 100, sheets: 200, weight: 50, byWeight: false }],
  });
  assert.equal(byWeight.running, 5000);
  assert.equal(bySheets.running, 20000);
});

test('التسعير — كمية صفر لا تعطي ما لا نهاية (عطل البطاقة 30 في الأصل)', () => {
  const r = calcPrice({ kabsat: 1000, requiredAmount: 0, uv: 1, uvPrice: 1 });
  assert.equal(Number.isFinite(r.unitPrice), true);
  assert.equal(r.unitPrice, 0);
  assert.ok(r.warnings.some((w) => w.includes('الكمية المطلوبة صفر')));
});

test('الطرود والمحتوى الاضافي', () => {
  assert.deepEqual(splitParcels(10000, 300), { parcels: 33, extra: 100 });
  assert.deepEqual(splitParcels(10000, 0), { parcels: 0, extra: 10000 });
});

test('المتبقي من التسليم والزيادة', () => {
  assert.equal(deliveryStatus(10000, 8000).remaining, 2000);
  assert.equal(deliveryStatus(10000, 11000).isExcess, true);
});
