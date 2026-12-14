/**
 * Spoken layout words. Punctuation is left to the recognizer, which writes it itself: "period" is also a clinical word
 * (menstrual period, post-operative period), so it is never read as a command. Only layout words that are not clinical
 * language are: "new line" and "new paragraph" (and their Filipino forms), alone between other words.
 */
const LAYOUT: Array<[RegExp, string]> = [
  [/\s*\b(?:new paragraph|bagong talata)\b[.,]?\s*/gi, "\n\n"],
  [/\s*\b(?:new line|next line|bagong linya)\b[.,]?\s*/gi, "\n"],
];

export function applyLayoutWords(text: string): string {
  let out = text.trim();
  for (const [pattern, replacement] of LAYOUT) out = out.replace(pattern, replacement);
  return out
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .trim();
}

export interface Insertion {
  value: string;
  /** The inserted words, to be selected so the clinician sees what was added. */
  selectStart: number;
  selectEnd: number;
}

/**
 * Puts dictated words into a note field at the caret (replacing a selection), with a space or line break kept between
 * them and what is already there and the first letter capitalised after a sentence end. Returns null when the result
 * would pass `maxLength`: nothing is cut off silently.
 */
export function insertDictation(current: string, selectionStart: number, selectionEnd: number, dictated: string, maxLength: number): Insertion | null {
  const words = applyLayoutWords(dictated);
  if (!words) return null;
  const start = Math.max(0, Math.min(selectionStart, current.length));
  const end = Math.max(start, Math.min(selectionEnd, current.length));
  const before = current.slice(0, start);
  const after = current.slice(end);
  const atSentenceStart = before.trim() === "" || /[.!?:]\s*$/.test(before) || /\n\s*$/.test(before);
  const text = atSentenceStart ? words.charAt(0).toUpperCase() + words.slice(1) : words;
  const lead = before === "" || /\s$/.test(before) || text.startsWith("\n") ? "" : " ";
  const trail = after === "" || /^\s/.test(after) || /[\s]$/.test(text) ? "" : " ";
  const value = `${before}${lead}${text}${trail}${after}`;
  if (value.length > maxLength) return null;
  const selectStart = before.length + lead.length;
  return { value, selectStart, selectEnd: selectStart + text.length };
}
