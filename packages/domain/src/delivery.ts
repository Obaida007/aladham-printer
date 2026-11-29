/**
 * وصل التسليم — من frm_recieve_order في Printer.exe
 *   الطرود          = الكمية ÷ محتوى الطرد            (قسمة صحيحة)
 *   المحتوى الاضافي = الكمية − (الطرود × محتوى الطرد)  الباقي بعد الطرود الكاملة
 *   المتبقي        = كمية البطاقة − مجموع المسلَّم     سالب ⇐ يُعرض كـ"زيادة"
 */

export interface ParcelSplit {
  /** عدد الطرود الكاملة */
  parcels: number;
  /** المحتوى الاضافي: الباقي بعد الطرود الكاملة */
  extra: number;
}

export function splitParcels(amount: number, inside: number): ParcelSplit {
  if (!inside || inside <= 0) return { parcels: 0, extra: amount };
  const parcels = Math.trunc(amount / inside);
  return { parcels, extra: amount - parcels * inside };
}

export interface DeliveryStatus {
  /** مجموع ما سُلّم */
  delivered: number;
  /** المتبقي = كمية البطاقة − المسلَّم */
  remaining: number;
  /** سالب المتبقي يعني زيادة في التسليم */
  isExcess: boolean;
  /** نسبة الإنجاز 0..100 */
  progress: number;
}

export function deliveryStatus(cardAmount: number, deliveredTotal: number): DeliveryStatus {
  const remaining = cardAmount - deliveredTotal;
  return {
    delivered: deliveredTotal,
    remaining,
    isExcess: remaining < 0,
    progress:
      cardAmount > 0 ? Math.min(100, Math.round((deliveredTotal / cardAmount) * 100)) : 0,
  };
}

/** نوع البطاقة في tb_recieve_order.type — كما في الأصل */
export const RECEIVE_TYPE = {
  ORDER: 1,
  VARIOUS: 2,
  NSHRA: 3,
  BOOK: 4,
} as const;
