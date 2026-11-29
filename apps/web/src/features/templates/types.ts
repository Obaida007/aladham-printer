/** القالب — tb_work_measure */
export type Template = {
  id: number;
  width: number;
  length: number;
  repeat: number;
  templateNumber: string;
  measure: string;
  gramage: number;
  _count: { works: number };
};

/** لوح شائع يُقاس عليه التفصيل مرجعاً سريعاً في جدول القوالب */
export const REFERENCE_SHEET = { width: 72.5, length: 93.5 };
