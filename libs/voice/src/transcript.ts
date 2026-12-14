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
