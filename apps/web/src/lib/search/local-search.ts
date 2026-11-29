/**
 * The search a search box runs on the rows it already holds.
 *
 * A field loads its list once; every keystroke after that is answered here,
 * with no request and no debounce. The rules are the ones people expect from
 * a good picker:
 *
 * - Every word of the query must start a word of the option, in any order:
 *   "زيت ذر" finds "علبة زيت الذرة", "cash ac" finds "Main cash account".
 *   An Arabic word is also found without its article ("ذرة" → "الذرة").
 * - Arabic spelling variants are one letter: أ/إ/آ/ا, ى/ي, ة/ه, ؤ/ئ/ء, with
 *   diacritics and tatweel ignored; Arabic-Indic digits are digits.
 * - A code (code, tree number, number, barcode) is found by its beginning.
 * - A word is also found by how it sounds, across scripts: "zeton" and
 *   "zaitoon" find "زيتون", "زيتون" finds "Zaitoun" (see `phonetic.ts`). Voice
 *   search writes an Arabic word in Latin letters now and then; this is what
 *   keeps it from being "not found".
 * - Inside-a-word matches still count, below every word-start match, so a
 *   half-remembered name is never "not found".
 *
 * Results are ranked: exact name, then names that begin with the query, then
 * codes, then words matched in the typed order, then in any order, then
 * words that sound alike, then inside-word matches; ties go to the shorter name, then to the server order.
 */

import { querySoundKeys, wordSoundKeys } from "./phonetic";

const TASHKEEL = /[ؐ-ًؚ-ٰٟۖ-ۭ]/;
const TATWEEL = "ـ";
const SEPARATOR = /[\s\\/_\-.،,:;؛|+*"'`()[\]{}<>!?؟#&=~^%$@]/;
const ALEF = /[آأإٱ]/;
const YA = /[ىی]/;
const TA_MARBUTA = "ة";
const HAMZA = /[ؤئ]/;
const KAF = "ک"; // Persian kaf, typed on some keyboards

/** Arabic-Indic and Persian digits as ASCII digits. */
function asciiDigit(char: string): string | null {
  const code = char.charCodeAt(0);
  if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
  if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0);
  return null;
}

function foldChar(char: string): string | null {
  if (TASHKEEL.test(char) || char === TATWEEL) return null;
  if (SEPARATOR.test(char)) return " ";
  const digit = asciiDigit(char);
  if (digit) return digit;
  if (ALEF.test(char)) return "ا";
  if (YA.test(char)) return "ي";
  if (char === TA_MARBUTA) return "ه";
  if (HAMZA.test(char)) return "ء";
  if (char === KAF) return "ك";
  const lower = char.toLowerCase();
  return lower.length === 1 ? lower : char;
}

export interface FoldedText {
  /** The search form of the text: folded letters, single spaces. */
  text: string;
  /** For each character of `text`, its index in the original string. */
  map: number[];
  /** Where each word of `text` starts (also after an Arabic article). */
  starts: number[];
}

/** Folds a text for searching, remembering where every character came from. */
export function foldText(input: unknown): FoldedText {
  const source = input == null ? "" : String(input);
  let text = "";
  const map: number[] = [];
  for (let index = 0; index < source.length; index += 1) {
    const folded = foldChar(source[index]);
    if (folded === null) continue;
    if (folded === " ") {
      if (!text || text.endsWith(" ")) continue;
    }
    text += folded;
    map.push(index);
  }
  if (text.endsWith(" ")) {
    text = text.slice(0, -1);
    map.pop();
  }

  const starts: number[] = [];
  for (let index = 0; index < text.length; index += 1) {
    if (index !== 0 && text[index - 1] !== " ") continue;
    starts.push(index);
    // "الزيت" also starts at "زيت"; "والزيت"/"بالزيت" at "زيت" too
    const rest = text.slice(index);
    const article = /^(?:[وفبكل]?ال)(?=[^ ]{2,})/.exec(rest);
    if (article) starts.push(index + article[0].length);
  }
  return { text, map, starts };
}

/** The query as folded words. */
export function queryTokens(query: string): string[] {
  const { text } = foldText(query);
  return text ? text.split(" ") : [];
}

/** The parts of an option the search looks at. */
export interface SearchableFields {
  /** The name shown in the list. */
  label: string;
  /** Other names (a Latin name, say). */
  names?: unknown[];
  /** Codes, tree numbers, barcodes: found by their beginning. */
  codes?: unknown[];
}

/** One word of a folded text, with where it sits and how it sounds. */
interface SoundWord {
  start: number;
  end: number;
  keys: string[];
}

/** The words of a folded text and their sound keys. */
function soundWords(folded: FoldedText): SoundWord[] {
  const words: SoundWord[] = [];
  let start = 0;
  for (let index = 0; index <= folded.text.length; index += 1) {
    if (index < folded.text.length && folded.text[index] !== " ") continue;
    if (index > start) {
      const word = folded.text.slice(start, index);
      words.push({ start, end: index, keys: wordSoundKeys(word) });
    }
    start = index + 1;
  }
  return words;
}

interface Prepared {
  label: FoldedText;
  names: FoldedText[];
  codes: string[];
  /** Computed on the first search that needs them. */
  sounds?: SoundWord[][];
}

const compactCode = (value: unknown) => foldText(value).text.replace(/ /g, "");

function prepare(fields: SearchableFields): Prepared {
  return {
    label: foldText(fields.label),
    names: (fields.names ?? []).filter((n) => n != null && n !== "").map(foldText),
    codes: (fields.codes ?? [])
      .filter((c) => c != null && c !== "")
      .map(compactCode)
      .filter(Boolean),
  };
}

/** Where `token` begins a word of `folded`, at or after none of `used`. */
function wordStartMatch(folded: FoldedText, token: string, used: Set<number>): number {
  for (const start of folded.starts) {
    if (!used.has(start) && folded.text.startsWith(token, start)) return start;
  }
  return -1;
}

/**
 * Where each sound key starts one of `words` (each word used once), or null
 * when one of them does not. Indexes into `words`.
 */
function soundMatch(words: SoundWord[], keys: string[]): number[] | null {
  const used = new Set<number>();
  const at: number[] = [];
  for (const key of keys) {
    const index = words.findIndex(
      (word, i) => !used.has(i) && word.keys.some((wordKey) => wordKey.startsWith(key))
    );
    if (index < 0) return null;
    used.add(index);
    at.push(index);
  }
  return at;
}

/** How well a name answers the query by sound alone: 0 when it does not. */
function scoreSound(words: SoundWord[], keys: string[]): number {
  // one consonant is too little to tell words apart by sound
  if (!keys.length || keys.join("").length < 2) return 0;
  const at = soundMatch(words, keys);
  if (!at) return 0;
  const inOrder = at.every((index, i) => i === 0 || index > at[i - 1]);
  return inOrder ? 450 : 400;
}

/** How well one folded name answers the query: 0 when it does not. */
function scoreName(folded: FoldedText, query: string, tokens: string[]): number {
  if (!folded.text) return 0;
  if (folded.text === query) return 1000;
  if (folded.text.startsWith(query)) return 900;

  const used = new Set<number>();
  const positions: number[] = [];
  let allWordStarts = true;
  for (const token of tokens) {
    const at = wordStartMatch(folded, token, used);
    if (at < 0) {
      allWordStarts = false;
      break;
    }
    used.add(at);
    positions.push(at);
  }
  if (allWordStarts) {
    const inOrder = positions.every((at, i) => i === 0 || at > positions[i - 1]);
    const firstWord = positions[0] === 0;
    if (inOrder && firstWord) return 800;
    if (inOrder) return 700;
    return 600;
  }

  if (tokens.every((token) => folded.text.includes(token))) return 200;
  return 0;
}

function scorePrepared(
  prepared: Prepared,
  query: string,
  tokens: string[],
  sounds: string[]
): number {
  let best = scoreName(prepared.label, query, tokens);
  for (const name of prepared.names) {
    // another name is a good answer, but never above the shown name's equal
    best = Math.max(best, scoreName(name, query, tokens) - 50);
  }
  const code = query.replace(/ /g, "");
  if (code) {
    for (const value of prepared.codes) {
      if (value === code) best = Math.max(best, 950);
      else if (value.startsWith(code)) best = Math.max(best, 850);
      else if (code.length >= 3 && value.includes(code)) best = Math.max(best, 150);
    }
  }
  // By sound only when the spelling found nothing better: it is the costlier
  // look, and a spelled match always outranks it.
  if (best < 450 && sounds.length) {
    prepared.sounds ??= [prepared.label, ...prepared.names].map(soundWords);
    const [label, ...names] = prepared.sounds;
    best = Math.max(best, scoreSound(label, sounds));
    for (const name of names) best = Math.max(best, scoreSound(name, sounds) - 50);
  }
  return best;
}

/**
 * Remembers each option's search form, so a list of thousands is folded once
 * and not on every keystroke. Keyed by the option object itself.
 */
export class LocalSearchIndex<T extends object> {
  private cache = new WeakMap<T, Prepared>();

  constructor(private fieldsOf: (item: T) => SearchableFields) {}

  private prepared(item: T): Prepared {
    let entry = this.cache.get(item);
    if (!entry) {
      entry = prepare(this.fieldsOf(item));
      this.cache.set(item, entry);
    }
    return entry;
  }

  /** The options that answer `query`, best first. An empty query keeps them all. */
  search(items: T[], query: string): T[] {
    const { text } = foldText(query);
    if (!text) return items;
    const tokens = text.split(" ");
    const sounds = querySoundKeys(tokens);
    const scored: { item: T; score: number; length: number; index: number }[] = [];
    items.forEach((item, index) => {
      const prepared = this.prepared(item);
      const score = scorePrepared(prepared, text, tokens, sounds);
      if (score > 0) {
        scored.push({ item, score, length: prepared.label.text.length, index });
      }
    });
    scored.sort(
      (a, b) => b.score - a.score || a.length - b.length || a.index - b.index
    );
    return scored.map((entry) => entry.item);
  }
}

/**
 * The parts of `label` to emphasise for `query`, as [start, end) ranges of the
 * original string: each query word where it begins a word, failing that
 * where it appears, and failing that the whole word that sounds like it.
 */
export function highlightRanges(label: string, query: string): [number, number][] {
  const folded = foldText(label);
  const tokens = queryTokens(query);
  if (!folded.text || !tokens.length) return [];

  const ranges: [number, number][] = [];
  const used = new Set<number>();
  let words: SoundWord[] | null = null;
  const usedWords = new Set<number>();
  // longest words first, so "زيت ز" marks "زيت" before the lone "ز"
  for (const token of [...tokens].sort((a, b) => b.length - a.length)) {
    let at = wordStartMatch(folded, token, used);
    if (at < 0) at = folded.text.indexOf(token);
    if (at < 0) {
      // "zeton" in "زيت زيتون": the word that sounds like it, whole
      const [key] = querySoundKeys([token]);
      if (!key) continue;
      words ??= soundWords(folded);
      const index = words.findIndex(
        (word, i) => !usedWords.has(i) && word.keys.some((wordKey) => wordKey.startsWith(key))
      );
      if (index < 0) continue;
      usedWords.add(index);
      const word = words[index];
      ranges.push([folded.map[word.start], folded.map[word.end - 1] + 1]);
      continue;
    }
    used.add(at);
    const end = at + token.length - 1;
    ranges.push([folded.map[at], folded.map[end] + 1]);
  }

  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
  }
  return merged;
}
