'use client';

import * as React from 'react';
import { floorDiv, type CutLine } from '@printer/domain';

/**
 * رسم نمط القصّ بمقياس حقيقي. المستطيلات الملوَّنة هي القطع الخارجة،
 * والمساحة المخطّطة هي الهدر. التوضيع هنا يتبع الخوارزميات حرفياً:
 * الأصل كان يرجع عدداً فقط، والرسم إضافة لم تكن في البرنامج القديم.
 */

export interface Piece {
  x: number;
  y: number;
  w: number;
  h: number;
  /** قطعة مُدارة 90° عن اتجاه القالب الأساسي */
  rotated: boolean;
}

export function layoutPattern(
  pattern: 1 | 2 | 3,
  x: number,
  y: number,
  xbig: number,
  ybig: number,
): Piece[] {
  const pieces: Piece[] = [];
  if (!(x > 0) || !(y > 0) || !(xbig > 0) || !(ybig > 0)) return pieces;

  if (pattern === 1) {
    const cols = floorDiv(xbig, x);
    const rows = floorDiv(ybig, y);
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++)
        pieces.push({ x: i * x, y: j * y, w: x, h: y, rotated: false });

    // الشريط المتبقّي أعلى الشبكة يُملأ بقطع مُدارة
    const rest = ybig - rows * y;
    const colsB = floorDiv(xbig, y);
    const rowsB = floorDiv(rest, x);
    for (let i = 0; i < colsB; i++)
      for (let j = 0; j < rowsB; j++)
        pieces.push({ x: i * y, y: rows * y + j * x, w: y, h: x, rotated: true });

    return pieces;
  }

  if (pattern === 2) {
    // القالب مُدار 90° من البداية
    const across = floorDiv(xbig, y);
    const down = floorDiv(ybig, x);
    for (let i = 0; i < across; i++)
      for (let j = 0; j < down; j++)
        pieces.push({ x: i * y, y: j * x, w: y, h: x, rotated: true });

    const rest = xbig - across * y;
    const colsB = floorDiv(rest, x);
    const rowsB = floorDiv(ybig, y);
    for (let i = 0; i < colsB; i++)
      for (let j = 0; j < rowsB; j++)
        pieces.push({ x: across * y + i * x, y: j * y, w: x, h: y, rotated: false });

    return pieces;
  }

  // النمط الثالث: يتنازل عن عمود كامل ليفتح شريطاً جانبياً
  let cols = floorDiv(xbig, x);
  const rows = floorDiv(ybig, y);
  if (cols <= 0 || xbig - (cols - 1) * x < y) return pieces;

  cols -= 1;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      pieces.push({ x: i * x, y: j * y, w: x, h: y, rotated: false });

  // الشريط الجانبي: قطع مُدارة مرصوفة على كامل الطول
  const sideCount = floorDiv(ybig, x);
  for (let j = 0; j < sideCount; j++)
    pieces.push({ x: cols * x, y: j * x, w: y, h: x, rotated: true });

  // ثم ما يتبقّى فوق الشبكة
  const xbig2 = cols * x;
  const ybig2 = ybig - rows * y;
  const colsC = floorDiv(xbig2, y);
  const rowsC = floorDiv(ybig2, x);
  for (let i = 0; i < colsC; i++)
    for (let j = 0; j < rowsC; j++)
      pieces.push({ x: i * y, y: rows * y + j * x, w: y, h: x, rotated: true });

  return pieces;
}

/**
 * الرسم نفسه، لأي مجموعة قطع من أي مصدر — الأنماط الثلاثة أو الخوارزمية.
 *
 * `cuts` اختياري: القصّات المقصليّة الكبرى تُرسم خطوطاً متقطّعة فوق القطع،
 * لأن القطع وحدها لا تقول للعامل **من أين يبدأ بالسكّين**.
 */
export function SheetDiagram({
  id,
  pieces,
  sheetX,
  sheetY,
  cuts,
  emptyText,
  className,
  label,
}: {
  /** معرّف فريد — نمط التخطيط في SVG يحتاج معرّفاً لا يتكرّر في الصفحة */
  id: string;
  pieces: Piece[];
  /** ضلعا اللوح مرتَّبان: sheetX ≤ sheetY */
  sheetX: number;
  sheetY: number;
  cuts?: CutLine[];
  emptyText?: string;
  className?: string;
  label?: string;
}) {
  const pad = 3;
  const vbW = sheetX + pad * 2;
  const vbH = sheetY + pad * 2;

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className={className ?? 'block h-auto w-full'}
      role="img"
      aria-label={label ?? `${pieces.length} قطعة من اللوح`}
    >
      {/* هدر مخطّط */}
      <defs>
        <pattern
          id={`waste-${id}`}
          width="2.4"
          height="2.4"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="2.4"
            stroke="currentColor"
            strokeWidth="0.6"
            className="text-muted-foreground/35"
          />
        </pattern>
      </defs>

      {/* اللوح */}
      <rect
        x={pad}
        y={pad}
        width={sheetX}
        height={sheetY}
        fill={`url(#waste-${id})`}
        className="text-muted-foreground"
      />
      <rect
        x={pad}
        y={pad}
        width={sheetX}
        height={sheetY}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
        className="text-foreground/55"
      />

      {/* القطع */}
      {pieces.map((p, i) => (
        <rect
          key={i}
          x={pad + p.x}
          y={pad + p.y}
          width={p.w}
          height={p.h}
          strokeWidth="0.5"
          className={p.rotated ? 'fill-kraft/35 stroke-kraft' : 'fill-primary/25 stroke-primary'}
        />
      ))}

      {/* القصّات الكبرى — الأعمق رتبةً أرفع خطاً */}
      {cuts?.map((c, i) => (
        <line
          key={`c${i}`}
          x1={pad + c.x1}
          y1={pad + c.y1}
          x2={pad + c.x2}
          y2={pad + c.y2}
          stroke="currentColor"
          strokeWidth={Math.max(0.45, 1.3 - c.depth * 0.3)}
          strokeDasharray="2.4 1.6"
          strokeLinecap="round"
          className="text-destructive/80"
        />
      ))}

      {pieces.length === 0 && emptyText && (
        <text
          x={vbW / 2}
          y={vbH / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={Math.max(5, sheetX / 12)}
          className="fill-muted-foreground"
        >
          {emptyText}
        </text>
      )}
    </svg>
  );
}

export function CuttingDiagram({
  pattern,
  formX,
  formY,
  sheetX,
  sheetY,
  className,
}: {
  pattern: 1 | 2 | 3;
  /** ضلعا القالب مرتَّبان: formX ≤ formY */
  formX: number;
  formY: number;
  /** ضلعا اللوح مرتَّبان: sheetX ≤ sheetY */
  sheetX: number;
  sheetY: number;
  className?: string;
}) {
  const pieces = React.useMemo(
    () => layoutPattern(pattern, formX, formY, sheetX, sheetY),
    [pattern, formX, formY, sheetX, sheetY],
  );

  return (
    <SheetDiagram
      id={`p${pattern}`}
      pieces={pieces}
      sheetX={sheetX}
      sheetY={sheetY}
      emptyText="الشرط لم يتحقق"
      className={className}
      label={`نمط القصّ ${pattern}: ${pieces.length} قطعة`}
    />
  );
}
