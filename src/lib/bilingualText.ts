/**
 * Bilingual Telugu + English detection and speech splitting utilities.
 * Keeps shared numbers, ₹ amounts, and math symbols (+, −, ×, ÷, =) in both streams.
 */

export interface BilingualSplitResult {
  te: string;
  en: string;
  isBilingual: boolean;
}

const TELUGU_RE = /[\u0C00-\u0C7F]/;
const EN_WORD_RE = /[A-Za-z]{2,}/;
const HAS_MATH_OR_NUM_RE = /[\d₹+−\-×÷=]/;

/**
 * Returns true only when text contains BOTH Telugu script and English words (2+ ASCII letters).
 */
export function isBilingualText(text: string): boolean {
  if (!text) return false;
  return TELUGU_RE.test(text) && EN_WORD_RE.test(text);
}

/**
 * Checks whether joined text and/or items contain both Telugu script and English words.
 */
export function hasBilingualContent(text?: string, items?: string[]): boolean {
  const joined = [text ?? '', ...(items ?? [])].join(' ');
  return isBilingualText(joined);
}

function cleanSegment(seg: string): string {
  return seg
    .replace(/\s+/g, ' ')
    .replace(/^[\s/·,;:\-–—]+|[\s/·,;:\-–—]+$/g, '')
    .trim();
}

function isPureNumericOrMath(seg: string): boolean {
  return !TELUGU_RE.test(seg) && !EN_WORD_RE.test(seg) && HAS_MATH_OR_NUM_RE.test(seg);
}

function splitInlineToken(token: string): {te: string[]; en: string[]} {
  const te: string[] = [];
  const en: string[] = [];

  // Parenthetical English or Telugu gloss: "1. Physical development (శారీరక అభివృద్ధి)" or "శారీరక అభివృద్ధి (Physical development)"
  const parenMatch = token.match(/^([^(]+?)\s*\(([^)]+)\)\s*$/);
  if (parenMatch) {
    const outer = cleanSegment(parenMatch[1]);
    const inner = cleanSegment(parenMatch[2]);
    const outerTe = TELUGU_RE.test(outer);
    const outerEn = EN_WORD_RE.test(outer);
    const innerTe = TELUGU_RE.test(inner);
    const innerEn = EN_WORD_RE.test(inner);

    if (outerTe && !outerEn && innerEn && !innerTe) {
      te.push(outer);
      en.push(inner);
      return {te, en};
    }
    if (outerEn && !outerTe && innerTe && !innerEn) {
      en.push(outer);
      te.push(inner);
      return {te, en};
    }
  }

  // Handle inline word/phrase slashes without spaces like "కూర్చొని/Sit" or "సంఖ్య/Number"
  if (token.includes('/') && !/\s\/\s/.test(token)) {
    const subParts = token.split('/').map(cleanSegment).filter(Boolean);
    if (subParts.length >= 2) {
      const subTe = subParts.filter((s) => TELUGU_RE.test(s) && !EN_WORD_RE.test(s));
      const subEn = subParts.filter((s) => EN_WORD_RE.test(s) && !TELUGU_RE.test(s));
      if (subTe.length > 0 && subEn.length > 0) {
        te.push(subTe.join(' '));
        en.push(subEn.join(' '));
        return {te, en};
      }
    }
  }

  const hasTe = TELUGU_RE.test(token);
  const hasEn = EN_WORD_RE.test(token);

  if (hasTe && !hasEn) {
    te.push(token);
  } else if (hasEn && !hasTe) {
    en.push(token);
  } else if (isPureNumericOrMath(token)) {
    te.push(token);
    en.push(token);
  } else if (hasTe && hasEn) {
    // Mixed words without a clear separator — split word-by-word while keeping numbers/math in both.
    const words = token.split(/\s+/);
    const teWords: string[] = [];
    const enWords: string[] = [];
    for (const w of words) {
      const cw = w.replace(/^[,;:()]+|[,;:()]+$/g, '');
      if (!cw) continue;
      if (TELUGU_RE.test(cw)) {
        teWords.push(cw);
      } else if (EN_WORD_RE.test(cw)) {
        enWords.push(cw);
      } else if (HAS_MATH_OR_NUM_RE.test(cw) || /^[₹+−\-×÷=]$/.test(cw)) {
        teWords.push(cw);
        enWords.push(cw);
      }
    }
    if (teWords.length > 0) te.push(teWords.join(' '));
    if (enWords.length > 0) en.push(enWords.join(' '));
  } else if (token) {
    // Keep neutral symbols/emoji out of TTS unless purely numeric.
  }

  return {te, en};
}

/**
 * Cleanly splits bilingual text (" / ", " · ", inline "తెలుగు/English", and
 * parenthetical glosses) into Telugu-only and English-only speech strings.
 */
export function splitBilingualForSpeech(text: string): BilingualSplitResult {
  const raw = (text ?? '').trim();
  if (!raw) return {te: '', en: '', isBilingual: false};

  if (!isBilingualText(raw)) {
    if (TELUGU_RE.test(raw)) return {te: raw, en: '', isBilingual: false};
    if (EN_WORD_RE.test(raw)) return {te: '', en: raw, isBilingual: false};
    return {te: raw, en: raw, isBilingual: false};
  }

  // Split by explicit bilingual delimiters (" / ", " · ", " | ")
  const majorParts = raw
    .split(/\s+[\/·|]\s+/)
    .map(cleanSegment)
    .filter(Boolean);

  const teParts: string[] = [];
  const enParts: string[] = [];

  for (const part of majorParts) {
    // Check if a major part contains a dash-separated title prefix with a parenthetical gloss:
    // e.g. "Unit 4 — Numbers 10 to 20 (సంఖ్యలు 10 నుండి 20)"
    const parenInPart = part.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    if (parenInPart) {
      const outer = cleanSegment(parenInPart[1]);
      const inner = cleanSegment(parenInPart[2]);
      const outerTe = TELUGU_RE.test(outer);
      const outerEn = EN_WORD_RE.test(outer);
      const innerTe = TELUGU_RE.test(inner);
      const innerEn = EN_WORD_RE.test(inner);
      if (outerEn && !outerTe && innerTe && !innerEn) {
        enParts.push(outer);
        teParts.push(inner);
        continue;
      }
      if (outerTe && !outerEn && innerEn && !innerTe) {
        teParts.push(outer);
        enParts.push(inner);
        continue;
      }
    }

    const res = splitInlineToken(part);
    teParts.push(...res.te);
    enParts.push(...res.en);
  }

  const te = teParts.join(', ').replace(/\s+/g, ' ').trim();
  const en = enParts.join(', ').replace(/\s+/g, ' ').trim();

  return {
    te,
    en,
    isBilingual: te.length > 0 && en.length > 0,
  };
}

export function extractSpeechText(text: string, targetLang: 'te-IN' | 'en-IN'): string {
  const split = splitBilingualForSpeech(text);
  if (!split.isBilingual) {
    if (targetLang === 'te-IN') return split.te || text.trim();
    return split.en || text.trim();
  }
  return targetLang === 'te-IN' ? split.te : split.en;
}

export function extractSpeechItems(items: string[], targetLang: 'te-IN' | 'en-IN'): string[] {
  return items.map((item) => {
    if (!item || !item.trim()) return '';
    return extractSpeechText(item, targetLang);
  });
}
