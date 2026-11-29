import { SETUP_ALLOWANCE, type CardKind } from '@printer/domain';

export const CARD_KINDS: Array<{
  value: CardKind;
  label: string;
  short: string;
  description: string;
  allowance: number;
  formula: string;
}> = [
  {
    value: 'ORDER',
    label: 'بطاقة عمل',
    short: 'عمل',
    description: 'الطلب العادي على الكرتون بقالب مسجَّل',
    allowance: SETUP_ALLOWANCE.ORDER,
    formula: 'الكمية ÷ التكرار + 200',
  },
  {
    value: 'VARIOUS',
    label: 'بطاقة منوعة',
    short: 'منوعة',
    description: 'طلب بقياس حر دون قالب مسجَّل',
    allowance: SETUP_ALLOWANCE.VARIOUS,
    formula: 'الكمية ÷ التكرار + 200',
  },
  {
    value: 'BOOK',
    label: 'بطاقة دفاتر',
    short: 'دفاتر',
    description: 'الدفاتر — تضيف مفهوم التقاطيع',
    allowance: SETUP_ALLOWANCE.BOOK,
    formula: '(الكمية × التقاطيع) ÷ التكرار + 25',
  },
  {
    value: 'NSHRA',
    label: 'بطاقة نشرة',
    short: 'نشرة',
    description: 'النشرات — تحسب الأطباق بدل الكبسات',
    allowance: SETUP_ALLOWANCE.NSHRA,
    formula: 'الكمية ÷ التكرار + 50',
  },
];

export function kindInfo(kind: string) {
  return CARD_KINDS.find((k) => k.value === kind) ?? CARD_KINDS[0];
}

export const FACE_OPTIONS = [
  { value: 0, label: 'لا يوجد' },
  { value: 1, label: 'وجه' },
  { value: 2, label: 'خلف' },
  { value: 3, label: 'وجهين' },
];

/** بنود التسعير بترتيب العرض وتسمياتها العربية */
export const PRICE_FIELDS = {
  running: [
    { key: 'colorPrice1', label: 'سعر اللون 1', hint: 'يُضرب في عدد الألوان × الكبسات ÷ 1000' },
    { key: 'colorPrice2', label: 'سعر اللون 2' },
    { key: 'colorPrice3', label: 'سعر اللون 3' },
    { key: 'uvPrice', label: 'UV', hint: 'الكبسات × السعر، ×2 للوجهين' },
    { key: 'matPrice', label: 'مت' },
    { key: 'lamPrice', label: 'لميع' },
    { key: 'notePrice', label: 'ملاحظة' },
    { key: 'harari', label: 'حراري' },
    { key: 'bals', label: 'بلص' },
    { key: 'kharez', label: 'خارز' },
    { key: 'tagmea', label: 'تجميعة' },
    { key: 'tarkem', label: 'ترقيم' },
    { key: 'lask', label: 'لصق', hint: 'يُضرب في الكمية المطلوبة' },
  ],
  prepress: [
    { key: 'sormPrice', label: 'سعر السورم' },
    { key: 'sormNum', label: 'عدد السورم' },
    { key: 'gtoPrice', label: 'سعر الجيتو' },
    { key: 'gtoNum', label: 'عدد الجيتو' },
    { key: 'kleshi', label: 'كليشيه' },
    { key: 'kalep', label: 'قالب' },
  ],
} as const;

export type PriceFieldKey =
  | (typeof PRICE_FIELDS.running)[number]['key']
  | (typeof PRICE_FIELDS.prepress)[number]['key'];
