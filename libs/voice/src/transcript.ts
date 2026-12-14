/**
 * What was heard, made ready to be read as a typed question: spaces collapsed, sentence punctuation the recognizer adds
 * removed (the readers look at words only), and cut to the length the question box allows.
 */
export function cleanTranscript(heard: string, maxLength = 200): string {
  return heard
    .replace(/\s+/g, " ")
    .replace(/[.,;:!?¿¡]+(?=\s|$)/g, "")
    .trim()
    .slice(0, maxLength)
    .trim();
}

/** Edit distance between two words, case and accents ignored. */
export function editDistance(a: string, b: string): number {
  const x = fold(a);
  const y = fold(b);
  if (x === y) return 0;
  let previous = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const current = [i];
    for (let j = 1; j <= y.length; j++) {
      current[j] = Math.min((previous[j] ?? 0) + 1, (current[j - 1] ?? 0) + 1, (previous[j - 1] ?? 0) + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[y.length] ?? 0;
}

function fold(word: string): string {
  return word.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * The words of what was heard that are close to, but not exactly, a word the application knows — a recognition slip such
 * as "noshow" or "revenew". Each carries the known word it may have meant; nothing is replaced: the person is shown the
 * suggestion and chooses. Words shorter than four letters and exact matches are left alone.
 */
export function likelyMishearings(heard: string, vocabulary: readonly string[]): Array<{ heard: string; meant: string }> {
  const known = new Set(vocabulary.map(fold));
  const result: Array<{ heard: string; meant: string }> = [];
  for (const word of cleanTranscript(heard).split(" ")) {
    const folded = fold(word);
    if (folded.length < 4 || known.has(folded) || /\d/.test(folded)) continue;
    let best: { word: string; distance: number } | null = null;
    for (const candidate of vocabulary) {
      const c = fold(candidate);
      if (Math.abs(c.length - folded.length) > 2) continue;
      const distance = editDistance(folded, c);
      const allowed = folded.length >= 7 ? 2 : 1;
      if (distance <= allowed && (!best || distance < best.distance)) best = { word: candidate, distance };
    }
    if (best) result.push({ heard: word, meant: best.word });
  }
  return result;
}

/** The words of a list of phrases, once each, for `likelyMishearings`. */
export function vocabularyOf(phrases: readonly string[]): string[] {
  return [
    ...new Set(
      phrases
        .flatMap((p) => p.split(/[^\p{L}\p{N}]+/u))
        .filter((w) => w.length >= 4)
        .map((w) => w.toLowerCase()),
    ),
  ];
}

const DIGIT_WORDS: Record<string, string> = {
  zero: "0",
  oh: "0",
  sero: "0",
  one: "1",
  isa: "1",
  two: "2",
  dalawa: "2",
  three: "3",
  tatlo: "3",
  four: "4",
  apat: "4",
  five: "5",
  lima: "5",
  six: "6",
  anim: "6",
  seven: "7",
  pito: "7",
  eight: "8",
  walo: "8",
  nine: "9",
  siyam: "9",
};

/**
 * Runs of two or more spoken digits ("zero zero four two", "oh oh 4 2") become digits ("0042"), for numbers such as a
 * patient number. A single digit word is left as spoken: "one" may be a choice, and "isa" or "lima" may be part of a name.
 */
export function spokenDigits(heard: string): string {
  const out: string[] = [];
  let run: Array<{ word: string; digit: string }> = [];
  const flush = () => {
    if (run.length >= 2) out.push(run.map((r) => r.digit).join(""));
    else out.push(...run.map((r) => r.word));
    run = [];
  };
  for (const word of heard.split(/\s+/).filter(Boolean)) {
    const lower = word.toLowerCase();
    const digit = /^\d$/.test(lower) ? lower : DIGIT_WORDS[lower];
    if (digit !== undefined) run.push({ word, digit });
    else {
      flush();
      out.push(word);
    }
  }
  flush();
  return out.join(" ");
}

const TEEN_WORDS: Record<string, number> = {
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};
const TENS_WORDS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const UNIT_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };

/**
 * English number words from ten to ninety-nine become digits ("last thirty days" → "last 30 days", "twenty one" or
 * "twenty-one" → "21"), so a spoken period or count reads like a typed one. Single digit words are left as spoken ("one"
 * may be a choice or a pronoun, and the digit runs are `spokenDigits`' job); hundreds and above are not converted.
 */
export function spokenNumbers(heard: string): string {
  const tokens = heard
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((word) => (/^[a-z]+-[a-z]+$/i.test(word) && word.split("-")[0]!.toLowerCase() in TENS_WORDS ? word.split("-") : [word]));
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i] ?? "";
    const lower = word.toLowerCase();
    const tens = TENS_WORDS[lower];
    const unit = UNIT_WORDS[(tokens[i + 1] ?? "").toLowerCase()];
    if (tens !== undefined && unit !== undefined) {
      out.push(String(tens + unit));
      i += 1;
    } else if (tens !== undefined) out.push(String(tens));
    else if (TEEN_WORDS[lower] !== undefined) out.push(String(TEEN_WORDS[lower]));
    else out.push(word);
  }
  return out.join(" ");
}

const ORDINALS: Array<[RegExp, number]> = [
  [/^(first|1st|una|isa|one|1)$/, 0],
  [/^(second|2nd|pangalawa|ikalawa|dalawa|two|2)$/, 1],
  [/^(third|3rd|pangatlo|ikatlo|tatlo|three|3)$/, 2],
  [/^(fourth|4th|ikaapat|apat|four|4)$/, 3],
  [/^(fifth|5th|ikalima|lima|five|5)$/, 4],
  [/^(sixth|6th|ikaanim|anim|six|6)$/, 5],
];
const CHOOSING_FILLER = new Set(["number", "no", "the", "ang", "yung", "open", "buksan", "please", "po", "pick", "choose", "ones"]);

/**
 * Whether what was heard only chooses one of the listed results — "two", "number two", "the second one", "ikalawa" — and
 * which (0-based). Anything else, or a number beyond the list, is not a choice (null), so a name is never mistaken for one.
 */
export function chosenOption(heard: string, count: number): number | null {
  const words = cleanTranscript(heard)
    .toLowerCase()
    .split(" ")
    .filter((w) => w && !CHOOSING_FILLER.has(w));
  // "the second one" leaves ["second", "one"]: the trailing "one" only points at the choice.
  const word = words.length === 2 && words[1] === "one" ? words[0] : words.length === 1 ? words[0] : undefined;
  if (!word) return null;
  const hit = ORDINALS.find(([pattern]) => pattern.test(word));
  return hit && hit[1] < count ? hit[1] : null;
}
