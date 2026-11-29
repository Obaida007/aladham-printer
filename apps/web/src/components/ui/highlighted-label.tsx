'use client';

import React from "react";
import { highlightRanges } from "@/lib/search";

/** Arabic letters that join to their neighbours. */
const JOINING = /[ؠ-يٮ-ۓەۺ-ۿ]/;
const ZWJ = "‍";

/**
 * The label, with the parts that answer the query emphasised.
 *
 * A boundary inside an Arabic word would show the letters on either side in
 * their separate forms ("ال م بيعات"): a zero-width joiner on both sides of
 * the cut keeps them joined.
 */
export function HighlightedLabel({ text, query }: { text: string; query: string }) {
  const ranges = highlightRanges(text, query);
  if (!ranges.length) return <span className="min-w-0 truncate">{text}</span>;
  const joins = (at: number) =>
    at > 0 && at < text.length && JOINING.test(text[at - 1]) && JOINING.test(text[at]);
  const piece = (from: number, to: number) =>
    (joins(from) ? ZWJ : "") + text.slice(from, to) + (joins(to) ? ZWJ : "");

  const parts: React.ReactNode[] = [];
  let at = 0;
  ranges.forEach(([start, end], index) => {
    if (start > at) parts.push(piece(at, start));
    parts.push(
      <mark
        key={index}
        // colour only: a weight or a padding change mid-word would also
        // break the letters apart
        className="m-0 bg-primary/20 p-0 text-inherit"
      >
        {piece(start, end)}
      </mark>
    );
    at = end;
  });
  if (at < text.length) parts.push(piece(at, text.length));
  // One span: the row is a flex box, where loose pieces would each be an
  // item of their own, set apart by its gap.
  return <span className="min-w-0 truncate">{parts}</span>;
}
