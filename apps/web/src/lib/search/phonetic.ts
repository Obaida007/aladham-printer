/**
 * One sound key for a word, whichever script it was written in.
 *
 * Voice search sometimes writes an Arabic word in Latin letters ("زيتون"
 * comes back as "zeton" or "zaitoon"), and people type names in Arabizi
 * ("7alib"). Both sides are reduced to the same consonant skeleton, so they
 * meet:
 *
 *   زيتون → ztn      zeton / zaitoon / zaytoun → ztn
 *   محمد  → mhmd     mohammed / muhamad        → mhmd
 *   سكر   → skr      sukkar / sucar            → skr
 *   حليب  → hlb      haleeb / 7alib            → hlb
 *
 * The rules, in order:
 * - Letters that one script tells apart and the other writes alike share a
 *   key: ق/ك/q/c → k, ت/ط → t, س/ص/ث/th → s, د/ض → d, ز/ظ/ذ/dh → z,
 *   ح/ه/h → h; ش/sh/ch → ʃ, خ/kh/x → x, غ/gh → g, ف/ph/v → f.
 * - Vowels are dropped, the long ones too (ا و ي ى ء ع, a e i o u w y):
 *   they are where the spellings disagree most.
 * - A doubled letter is one (sukkar = sukar) and a closing h is silent, as
 *   the closing ة is (فاطمة = fatima = fatimah).
 * - Arabizi digits stand for their letters inside a Latin word
 *   (7 → ح, 5 → خ, 3 → ع, 2 → ء, 8 → ق, 6 → ط, 9 → ص).
 */

const ARABIC: Record<string, string> = {
  ب: "b",
  پ: "b",
  ت: "t",
  ط: "t",
  ث: "s",
  س: "s",
  ص: "s",
  ج: "j",
  ح: "h",
  ه: "h",
  خ: "x",
  د: "d",
  ض: "d",
  ذ: "z",
  ز: "z",
  ظ: "z",
  ر: "r",
  ش: "ʃ",
  چ: "ʃ",
  ف: "f",
  ڤ: "f",
  ق: "k",
  ك: "k",
  گ: "g",
  غ: "g",
  ل: "l",
  م: "m",
  ن: "n",
};

/** Arabic letters with no consonant of their own here. */
const ARABIC_SILENT = /[اأإآءؤئعوىية]/;

const ARABIZI: Record<string, string> = {
  "7": "h",
  "5": "x",
  "8": "k",
  "6": "t",
  "9": "s",
  "3": "",
  "2": "",
};

const LATIN_LETTER = /[a-z]/;

/** The Latin spellings that stand for one Arabic sound. */
function latinDigraphs(word: string): string {
  return word
    .replace(/x/g, "ks") // the Latin x, before kh takes the letter for خ
    .replace(/kh/g, "x")
    .replace(/sh|ch/g, "ʃ")
    .replace(/gh/g, "g")
    .replace(/th/g, "s")
    .replace(/dh/g, "z")
    .replace(/ph/g, "f")
    .replace(/ck|q|c/g, "k")
    .replace(/v/g, "f");
}

/**
 * The sound key of one folded word (see `foldText`): lower case, Arabic
 * spelling variants already merged. Empty for a word that is all vowels.
 */
export function soundKey(word: string): string {
  if (!word) return "";
  const latin = LATIN_LETTER.test(word);
  let text = latin ? latinDigraphs(word) : word;

  let key = "";
  for (const char of text) {
    let out: string;
    if (ARABIC[char] !== undefined) out = ARABIC[char];
    else if (ARABIC_SILENT.test(char)) out = "";
    else if (/[aeiouwy]/.test(char)) out = "";
    else if (latin && ARABIZI[char] !== undefined) out = ARABIZI[char];
    else out = char;
    // a doubled letter is one
    if (out && !key.endsWith(out)) key += out;
  }
  // a closing h is silent: فاطمة / fatima / fatimah
  if (key.length > 1 && key.endsWith("h")) key = key.slice(0, -1);
  text = key;
  return text;
}

/** An Arabic article at the start of a word: ال, وال, بال, فال, كال, لل. */
const ARTICLE = /^(?:[وفبك]?ال|لل)(?=[^ ]{2,})/;

/** The sound keys a word can be found by: with and without its article. */
export function wordSoundKeys(word: string): string[] {
  const keys = [soundKey(word)];
  const article = ARTICLE.exec(word);
  if (article) keys.push(soundKey(word.slice(article[0].length)));
  return keys.filter(Boolean);
}

/**
 * The query's sound keys, one per word worth matching. A lone article
 * ("al", "el", "ال") says nothing about which word is meant and is left out.
 */
export function querySoundKeys(tokens: string[]): string[] {
  return tokens
    .map((token) => {
      const article = ARTICLE.exec(token);
      return soundKey(article ? token.slice(article[0].length) : token);
    })
    .filter((key) => key && key !== "l");
}
