'use client';

import * as React from 'react';
import {
  balanceCard,
  calcKabsat,
  calcWeight,
  computeTafsel,
  roundWeight,
  suggestSheets,
  weightBreakdown,
  type CardKind,
} from '@printer/domain';

export interface SheetCandidate {
  id: string;
  code: string | null;
  gramage: number;
  width: number;
  length: number;
  source: string | null;
  quantity: number;
  displayOrder: number;
  price: number;
  priceByWeight: boolean;
  purchaseDate: string | null;
  tafsel: number;
  wastePercent: number;
  wasteExact: number;
  pattern: number;
  unitWeightKg: number;
  stockWeightKg: number;
  neverUsed: boolean;
  class: { id: number; name: string };
  stock: { id: number; name: string };
  trader: { id: number; name: string };
}

export interface CardLine {
  /** معرّف سطر محفوظ (عند التعديل) */
  lineId?: string;
  sheetId: string;
  code: string | null;
  gramage: number;
  width: number;
  length: number;
  source: string | null;
  className: string;
  displayOrder: number;
  /** الرصيد المتوفر في المخزن قبل هذه البطاقة */
  available: number;
  quantity: number;
  salePrice: number;
  priceByWeight: boolean;
}

export interface CardFormState {
  kind: CardKind;
  customerId: string;
  workId: string;
  workName: string;
  formWidth: string;
  formLength: string;
  repeat: string;
  gramage: string;
  templateNumber: string;
  amount: string;
  /** الكبسات: فارغ ⇒ محسوبة تلقائياً */
  kabsat: string;
  kabsatManual: boolean;
  takem: string;
  takemNum: string;
  tarkem: string;
  color1: string;
  color2: string;
  color3: string;
  uv: number;
  lam: number;
  mat: number;
  tebo: boolean;
  brezo: boolean;
  bals: boolean;
  sorm: boolean;
  sormNum: string;
  gto: boolean;
  gtoNum: string;
  note: string;
  receivedDay: string;
  finishedDay: string;
  isPrepare: boolean;
}

export function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function emptyForm(kind: CardKind): CardFormState {
  return {
    kind,
    customerId: '',
    workId: '',
    workName: '',
    formWidth: '0',
    formLength: '0',
    repeat: '',
    gramage: '0',
    templateNumber: '',
    amount: '0',
    kabsat: '0',
    kabsatManual: false,
    takem: kind === 'BOOK' ? '1' : '',
    takemNum: '',
    tarkem: '',
    color1: '',
    color2: '',
    color3: '',
    uv: 0,
    lam: 0,
    mat: 0,
    tebo: false,
    brezo: false,
    bals: false,
    sorm: false,
    sormNum: '',
    gto: false,
    gtoNum: '',
    note: '',
    receivedDay: todayISO(),
    finishedDay: todayISO(7),
    isPrepare: false,
  };
}

/**
 * حسابات البطاقة لحظياً في المتصفّح بنفس دوال المنطق المشتركة التي تستخدمها
 * الخدمة. فائدة ذلك أن كل رقم يتحدّث مع الكتابة بلا انتظار الشبكة، وأن
 * الخدمة تُعيد الحساب عند الحفظ فلا تُعتمد قيمة من المتصفّح.
 */
export function useCardCalc(form: CardFormState, lines: CardLine[]) {
  return React.useMemo(() => {
    const fw = Number(form.formWidth) || 0;
    const fl = Number(form.formLength) || 0;
    const repeat = Number(form.repeat) || 0;
    const amount = Number(form.amount.replace(/,/g, '')) || 0;
    const gramage = Number(form.gramage) || 0;
    const takem = Number(form.takem) || 0;

    const autoKabsat = calcKabsat({ kind: form.kind, amount, repeat, takem });
    const kabsat = form.kabsatManual ? Number(form.kabsat) || 0 : autoKabsat;

    const enriched = lines.map((l) => {
      const t = computeTafsel(fw, fl, l.width, l.length);
      const weightKg = roundWeight(calcWeight(l.width, l.length, l.gramage, l.quantity));
      return {
        ...l,
        tafsel: t.tafsel,
        wastePercent: t.wastePercent,
        wasteExact: t.wasteExact,
        pattern: t.pattern,
        weightKg,
        coveredKabsat: l.quantity * t.tafsel,
        /// الأطباق — تخصّ النشرة
        atbak: t.tafsel > 0 ? Math.trunc(kabsat / t.tafsel) : 0,
      };
    });

    const balance = balanceCard(
      kabsat,
      enriched.map((l) => ({ sheets: l.quantity, tafsel: l.tafsel })),
    );

    const requiredWeight = calcWeight(fw, fl, gramage, kabsat);
    const drawnWeight = enriched.reduce((s, l) => s + l.weightKg, 0);

    return {
      fw,
      fl,
      repeat,
      amount,
      gramage,
      autoKabsat,
      kabsat,
      lines: enriched,
      balance,
      weights: weightBreakdown(requiredWeight, drawnWeight),
      /// العدد المقترح للوح جديد بحسب الباقي
      suggest: (tafsel: number, available: number) =>
        suggestSheets(balance.remaining, tafsel, available),
    };
    // الاعتماد على الحقول المستعملة وحدها: الصيغة السابقة ([form]) كانت تعيد
    // حساب التفصيل والهدر لكل سطر مع كل ضغطة مفتاح في الملاحظات أو الألوان.
  }, [
    form.kind,
    form.formWidth,
    form.formLength,
    form.repeat,
    form.amount,
    form.gramage,
    form.takem,
    form.kabsat,
    form.kabsatManual,
    lines,
  ]);
}
