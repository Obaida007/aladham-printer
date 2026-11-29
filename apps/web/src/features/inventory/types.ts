/** صفّ لوح الكرتون كما تُرجعه GET /sheets */
export type Sheet = {
  id: string;
  code: string | null;
  gramage: number;
  width: number;
  length: number;
  source: string | null;
  quantity: number;
  originalQty: number;
  displayOrder: number;
  price: number;
  priceByWeight: boolean;
  purchaseDate: string | null;
  docNumber: number | null;
  stockWeightKg: number;
  neverUsed: boolean;
  traderId: number;
  stockId: number;
  classId: number;
  trader: { id: number; name: string };
  stock: { id: number; name: string };
  class: { id: number; name: string };
  _count: { cardSheets: number };
};

export type Lookup = { id: number; name: string };

/** مجاميع المخزون المعروضة في تذييل الجدول وبطاقات المؤشّرات */
export function sheetTotals(rows: Sheet[] | undefined) {
  const list = rows ?? [];
  return {
    lines: list.length,
    sheets: list.reduce((s, r) => s + r.quantity, 0),
    weight: list.reduce((s, r) => s + r.stockWeightKg, 0),
    value: list.reduce(
      (s, r) => s + (r.priceByWeight ? r.price * r.stockWeightKg : r.price * r.quantity),
      0,
    ),
    low: list.filter((r) => r.quantity < 2).length,
  };
}
