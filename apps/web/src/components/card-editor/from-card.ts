import type { CardKind } from '@printer/domain';
import { emptyForm, type CardFormState, type CardLine } from './use-card-form';

/** شكل البطاقة كما تُرجعها الخدمة في GET /cards/:id */
export type CardDetailForEdit = {
  id: string;
  kind: CardKind;
  serialNumber: number;
  customerId: number;
  workId: string | null;
  workName: string;
  formWidth: number;
  formLength: number;
  repeat: number;
  gramage: number;
  templateNumber: string | null;
  amount: number;
  kabsat: number;
  takem: number | null;
  takemNum: number | null;
  tarkem: string | null;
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
  sormNum: string | null;
  gto: boolean;
  gtoNum: string | null;
  note: string;
  receivedDay: string;
  finishedDay: string;
  isPrepare: boolean;
  lines: Array<{
    id: string;
    sheetId: string;
    code: string | null;
    gramage: number;
    width: number;
    length: number;
    source: string | null;
    quantity: number;
    salePrice: number;
    available: number;
    displayOrder: number;
    priceByWeight: boolean;
    class: { id: number; name: string };
  }>;
};

export function toForm(c: CardDetailForEdit): CardFormState {
  return {
    ...emptyForm(c.kind),
    kind: c.kind,
    customerId: String(c.customerId),
    workId: c.workId ?? '',
    workName: c.workName,
    formWidth: String(c.formWidth),
    formLength: String(c.formLength),
    repeat: String(c.repeat),
    gramage: String(c.gramage),
    templateNumber: c.templateNumber ?? '',
    amount: String(c.amount),
    kabsat: String(c.kabsat),
    // الكبسات المحفوظة تُعرض كما هي؛ يمكن إعادة حسابها من الزر
    kabsatManual: true,
    takem: c.takem != null ? String(c.takem) : '',
    takemNum: c.takemNum != null ? String(c.takemNum) : '',
    tarkem: c.tarkem ?? '',
    color1: c.color1,
    color2: c.color2,
    color3: c.color3,
    uv: c.uv,
    lam: c.lam,
    mat: c.mat,
    tebo: c.tebo,
    brezo: c.brezo,
    bals: c.bals,
    sorm: c.sorm,
    sormNum: c.sormNum ?? '',
    gto: c.gto,
    gtoNum: c.gtoNum ?? '',
    note: c.note,
    receivedDay: c.receivedDay.slice(0, 10),
    finishedDay: c.finishedDay.slice(0, 10),
    isPrepare: c.isPrepare,
  };
}

export function toLines(c: CardDetailForEdit): CardLine[] {
  return c.lines.map((l) => ({
    lineId: l.id,
    sheetId: l.sheetId,
    code: l.code,
    gramage: l.gramage,
    width: l.width,
    length: l.length,
    source: l.source,
    className: l.class.name,
    displayOrder: l.displayOrder,
    // المتوفر المعروض يشمل ما سحبته هذه البطاقة، لأن التعديل يعيده ثم يخصم من جديد
    available: l.available + l.quantity,
    quantity: l.quantity,
    salePrice: l.salePrice,
    priceByWeight: l.priceByWeight,
  }));
}
