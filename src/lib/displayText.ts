/**
 * Display-only text cleanup helpers. Never mutates curriculum data in src/data/.
 */

/**
 * Strips noisy print page references such as "(Page 63)", "(Pages 78–79)",
 * "(pp. 158–159)", "(p. 12)", "(పుట 12)", "(పుటలు 12–13)" from card headings.
 */
export function stripPageRefs(text: string): string {
  return text
    .replace(/\s*\((?:pages?|pp?\.?|పుట(?:లు)?)\s*[\d\s–—,-]+\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Removes decorative musical/bullet symbols so rhyme lines read smoothly in TTS.
 */
export function cleanVerseForSpeech(line: string): string {
  return line
    .replace(/[♪♫🎵🎶•★⭐✨]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TELUGU_RE = /[\u0C00-\u0C7F]/;
const LATIN_RE = /[A-Za-z]/;

export function hasTeluguScript(text: string): boolean {
  return TELUGU_RE.test(text);
}

export function hasLatinScript(text: string): boolean {
  return LATIN_RE.test(text);
}

/**
 * Detects inline bilingual labels like "Physical development (శారీరక అభివృద్ధి)".
 */
export function splitBilingualParen(text: string): {en: string; te: string} | null {
  const match = text.match(/^([^(]+?)\s*\(([^)]*[\u0C00-\u0C7F][^)]*)\)\s*$/);
  if (!match) return null;
  const en = match[1].trim();
  const te = match[2].trim();
  if (!en || !te || !LATIN_RE.test(en) || !TELUGU_RE.test(te)) return null;
  return {en, te};
}

/**
 * Dispatches a global app toast event so helper components without an onToast prop
 * can still show mute or missing-Telugu-voice messages.
 */
export function dispatchAppToast(msg: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('dmb-toast', {detail: msg}));
}
