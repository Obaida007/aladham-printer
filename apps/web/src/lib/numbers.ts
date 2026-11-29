/**
 * معالجة الأرقام — منقولة من مشروع «السهل ويب» (src/lib/decimals.ts).
 * الفائدة هنا أن المستخدم قد يكتب بلوحة مفاتيح عربية (٠-٩) أو فارسية (۰-۹)،
 * وأن الفاصلة العشرية العربية (٫) تُقرأ نقطةً، فيصل الرقم إلى الخدمة لاتينياً.
 */
type NumericInput = string | number | null | undefined;

/**
 * Arabic-Indic (٠-٩) and Persian (۰-۹) digits and the Arabic decimal and
 * thousands separators as Latin ones so numeric inputs can accept either
 * keyboard layout.
 */
export const toLatinDigits = (text: NumericInput): string =>
  String(text ?? "")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".")
    .replace(/٬/g, ",");

/** A number written out in full: `${1e-7}` is "1e-7", which became "1-7". */
const toPlainText = (val: number): string => {
  if (Math.abs(val) >= 1e21) return String(val);
  // 10 decimals and 15 significant digits at most: no floating point noise
  const rounded = Number(Number(val.toFixed(10)).toPrecision(15));
  const text = String(rounded);
  return /e/i.test(text) ? rounded.toFixed(10).replace(/\.?0+$/, "") : text;
};

/**
 * The text of a value: a number to 10 decimals (0.1 + 0.2 is 0.3, not
 * 0.30000000000000004), an exponent ("1.29e-14") written out in full.
 */
const toNumberText = (val: string | number): string => {
  if (typeof val === "number") return Number.isFinite(val) ? toPlainText(val) : "";
  const text = toLatinDigits(val);
  return /e/i.test(text) && Number.isFinite(Number(text))
    ? toPlainText(Number(text))
    : text;
};

export const formatterNumber = (val: NumericInput): string | null => {
  // 0 is a value: it showed empty
  if (val === null || val === undefined || val === "") return null;
  const text = toNumberText(val).replace(/[^\d.+-]/g, "");
  const negative = text.startsWith("-");
  const [integer, ...decimals] = text.replace(/[+-]/g, "").split(".");
  // put after every three digits of the integer part only: the decimals of
  // 0.0000001 were grouped too ("0.0000,001")
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}${grouped}${
    decimals.length > 0 ? `.${decimals.join("")}` : ""
  }`;
};

export const parserNumber = (val: NumericInput): number | null => {
  if (val === null || val === undefined || val === "") return null;

const value = val
  ? Number(
      Number.parseFloat(
        // Arabic digits read, and "1.29e-14" no longer read as 1.29
        toNumberText(val)
          .replace(/[^\d,.+-]/g, "")
          .replace(/,/g, "")
          .replace(/(\.\d{4})\d+/g, "$1")
      ).toFixed(4)
    ) || 0
  : 0;
  return Number.isNaN(value) ? null : value ;
};

export const intParser = (val: NumericInput): string | null => {
  if (!val) return null;
  return toNumberText(val).replace(/(,*)/g, "").replace(/(\.)\d+/, "");
};
