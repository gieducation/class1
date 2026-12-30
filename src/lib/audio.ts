let audioCtx: AudioContext | null = null;
let voiceWarned = false;
const MUTE_KEY = 'dmb_global_muted_v1';
let muted = false;
try { muted = typeof window !== 'undefined' && window.localStorage.getItem(MUTE_KEY) === 'true'; } catch {}
export function isAppMuted(): boolean { return muted; }
export function setAppMuted(value: boolean): void {
  muted = value;
  try { window.localStorage.setItem(MUTE_KEY, String(value)); } catch {}
  if (value) {
    stopSpeech();
    if (audioCtx && audioCtx.state === 'running') void audioCtx.suspend().catch(() => {});
  }
}

export type SpeechStatus = 'idle' | 'playing' | 'paused';
export type SpeechLang = 'te-IN' | 'en-IN';

export const SPEECH_RATES = [0.5, 1, 1.5] as const;
export type SpeechRate = (typeof SPEECH_RATES)[number];

export interface SpeechSnapshot {
  status: SpeechStatus;
  sourceId: string | null;
  text: string;
  lang: SpeechLang;
  chunkIndex: number;
  chunkCount: number;
  itemIndex: number;
  rate: SpeechRate;
}

export interface SpeakOptions {
  /** Stable identifier so a specific button/card can toggle Play → Stop cleanly. */
  sourceId?: string;
  /** If true (default false), tapping the same active source stops playback instead of restarting. */
  toggle?: boolean;
  /** If false, skip speaking when another voice clip is already playing or paused. */
  interrupt?: boolean;
  /** Optional local MP3 URL; falls back cleanly to speech synthesis if missing or unplayable. */
  audioSrc?: string;
  /** Optional ordered lines/items to speak with exact 1:1 itemIndex highlight tracking. */
  items?: string[];
  /** When true, always use the requested lang voice instead of auto-detecting script per chunk. */
  strictLang?: boolean;
}

export interface RankedVoice {
  voice: SpeechSynthesisVoice;
  score: number;
  label: string;
  normalizedLang: string;
}

export interface VoiceCheckSummary {
  supported: boolean;
  total: number;
  teCount: number;
  enCount: number;
  bestTeLabel: string;
  bestEnLabel: string;
}

const RATE_STORAGE_KEY = 'dmb_speech_rate_v1';
const VOICE_PREFS_KEY = 'dmb_voice_prefs_v1';

type VoicePrefs = Partial<Record<SpeechLang, string>>;

function loadSavedRate(): SpeechRate {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(RATE_STORAGE_KEY);
    const num = Number(raw);
    if (SPEECH_RATES.includes(num as SpeechRate)) {
      return num as SpeechRate;
    }
  } catch {
    // Ignore storage errors
  }
  return 1;
}

function loadVoicePrefs(): VoicePrefs {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(VOICE_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as VoicePrefs;
    }
  } catch {
    // Ignore storage errors
  }
  return {};
}

function saveVoicePrefs(prefs: VoicePrefs): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(prefs));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Maps user-facing speed (0.5x / 1x / 1.5x) to calm child-friendly TTS speed
 * where 1x uses 0.8 for clear pronunciation.
 */
function toTtsRate(rate: SpeechRate): number {
  if (rate === 0.5) return 0.55;
  if (rate === 1.5) return 1.15;
  return 0.8;
}

/**
 * Maps user-facing speed to MP3 audio playbackRate where 1x stays at natural 1.0.
 */
function toAudioPlaybackRate(rate: SpeechRate): number {
  if (rate === 0.5) return 0.75;
  if (rate === 1.5) return 1.25;
  return 1.0;
}

function applyAudioPitchPreservation(el: HTMLAudioElement): void {
  try {
    el.preservesPitch = true;
    (el as HTMLAudioElement & {webkitPreservesPitch?: boolean; mozPreservesPitch?: boolean}).webkitPreservesPitch = true;
    (el as HTMLAudioElement & {mozPreservesPitch?: boolean}).mozPreservesPitch = true;
  } catch {
    // Ignore unsupported browsers
  }
}

let currentRate: SpeechRate = loadSavedRate();
let voicePrefs: VoicePrefs = loadVoicePrefs();
let voicesLoaded = false;

const IDLE_SNAPSHOT: SpeechSnapshot = {
  status: 'idle',
  sourceId: null,
  text: '',
  lang: 'te-IN',
  chunkIndex: 0,
  chunkCount: 0,
  itemIndex: -1,
  rate: currentRate,
};

let snapshot: SpeechSnapshot = IDLE_SNAPSHOT;
const listeners = new Set<() => void>();
const voiceListeners = new Set<() => void>();

// Internal playback queue & generation guard so cancel() callbacks never leak into the next session.
let sessionId = 0;
let chunks: string[] = [];
let chunkToItem: number[] = [];
let currentChunk = 0;
let currentLang: SpeechLang = 'te-IN';
let currentText = '';
let currentSourceId: string | null = null;
let currentItems: string[] | undefined;
let currentStrictLang = false;
let activeFallback: ((message: string) => void) | undefined;
let activeAudio: HTMLAudioElement | null = null;
let activeAudioSrc: string | null = null;
let pauseKeepAliveTimer: number | null = null;
let listenersAttached = false;

function normalizeSpeechText(text: string, _lang: SpeechLang): string {
  return text
    .replace(/[•·|♪♫🎵🎶★⭐✨—–_~`]+/g, ' ')
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeLangTag(lang: string): string {
  return (lang || '').replace(/_/g, '-').trim();
}

function scoreVoice(voice: SpeechSynthesisVoice, targetLang: SpeechLang): number {
  const norm = normalizeLangTag(voice.lang).toLowerCase();
  const target = targetLang.toLowerCase();
  const prefix = target.startsWith('te') ? 'te' : 'en';
  const name = (voice.name || '').toLowerCase();

  let score = 0;
  if (norm === target) {
    score += 100;
  } else if (prefix === 'en' && (norm === 'en-gb' || norm === 'en-us')) {
    score += 45;
  } else if (norm.startsWith(`${prefix}-`) || norm === prefix) {
    score += 40;
  } else {
    return -1;
  }

  if (name.includes('google')) {
    score += 30;
  }
  if (/natural|neural|enhanced/.test(name)) {
    score += 20;
  }

  return score;
}

function formatVoiceLabel(voice: SpeechSynthesisVoice): string {
  const cleanName = (voice.name || 'Voice').replace(/\s+/g, ' ').trim();
  const normLang = normalizeLangTag(voice.lang);
  return normLang ? `${cleanName} (${normLang})` : cleanName;
}

function emitVoices(): void {
  voiceListeners.forEach((cb) => cb());
}

export function subscribeVoices(listener: () => void): () => void {
  voiceListeners.add(listener);
  return () => {
    voiceListeners.delete(listener);
  };
}

export function areVoicesLoaded(): boolean {
  if (voicesLoaded) return true;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) {
      voicesLoaded = true;
      return true;
    }
  }
  return false;
}

export function getAvailableVoices(lang: SpeechLang): RankedVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const rawVoices = window.speechSynthesis.getVoices();
  if (rawVoices.length > 0) voicesLoaded = true;

  const ranked: RankedVoice[] = [];
  for (const voice of rawVoices) {
    const score = scoreVoice(voice, lang);
    if (score >= 0) {
      ranked.push({
        voice,
        score,
        label: formatVoiceLabel(voice),
        normalizedLang: normalizeLangTag(voice.lang),
      });
    }
  }

  ranked.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return Number(b.voice.localService) - Number(a.voice.localService);
  });

  return ranked;
}

export function getVoicePreference(lang: SpeechLang): string {
  return voicePrefs[lang] || '';
}

export function setVoicePreference(lang: SpeechLang, voiceURI: string): void {
  const next = {...voicePrefs};
  if (!voiceURI) {
    delete next[lang];
  } else {
    next[lang] = voiceURI;
  }
  voicePrefs = next;
  saveVoicePrefs(next);
  emitVoices();
}

export function getBestVoiceLabel(lang: SpeechLang): string {
  const ranked = getAvailableVoices(lang);
  if (ranked.length === 0) return lang === 'te-IN' ? 'తెలుగు వాయిస్ లేదు' : 'Default Voice';
  return ranked[0].label;
}

export function getBestVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  const ranked = getAvailableVoices(lang);
  if (ranked.length === 0) return undefined;
  const preferredURI = voicePrefs[lang];
  if (preferredURI) {
    const manual = ranked.find((r) => r.voice.voiceURI === preferredURI);
    if (manual) return manual.voice;
  }
  return ranked[0].voice;
}

export function refreshVoicesAndCheck(): VoiceCheckSummary {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  if (!supported) {
    return {
      supported: false,
      total: 0,
      teCount: 0,
      enCount: 0,
      bestTeLabel: '',
      bestEnLabel: '',
    };
  }

  const all = window.speechSynthesis.getVoices();
  if (all.length > 0) voicesLoaded = true;
  const teRanked = getAvailableVoices('te-IN');
  const enRanked = getAvailableVoices('en-IN');

  if (teRanked.length > 0) {
    voiceWarned = false;
  }

  emitVoices();

  return {
    supported: true,
    total: all.length,
    teCount: teRanked.length,
    enCount: enRanked.length,
    bestTeLabel: teRanked[0]?.label ?? '',
    bestEnLabel: enRanked[0]?.label ?? '',
  };
}

function disposeActiveAudio(): void {
  if (!activeAudio) return;
  const el = activeAudio;
  activeAudio = null;
  activeAudioSrc = null;
  try {
    el.onended = null;
    el.onerror = null;
    el.pause();
    el.currentTime = 0;
    el.removeAttribute('src');
    el.load();
  } catch {
    // Ignore media teardown quirks
  }
}

function emit(): void {
  listeners.forEach((cb) => cb());
}

function setSnapshot(next: SpeechSnapshot): void {
  snapshot = next;
  emit();
}

export function getSpeechSnapshot(): SpeechSnapshot {
  return snapshot;
}

export function getSpeechRate(): SpeechRate {
  return currentRate;
}

export function setSpeechRate(rate: SpeechRate): void {
  if (!SPEECH_RATES.includes(rate)) return;
  currentRate = rate;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(RATE_STORAGE_KEY, String(rate));
    }
  } catch {
    // Ignore storage errors
  }

  if (activeAudio) {
    try {
      applyAudioPitchPreservation(activeAudio);
      activeAudio.playbackRate = toAudioPlaybackRate(currentRate);
    } catch {
      // Ignore
    }
    setSnapshot({
      ...snapshot,
      rate: currentRate,
    });
    return;
  }

  if (snapshot.status === 'playing' && chunks.length > 0) {
    // Smoothly restart the current sentence chunk at the new speed without losing place.
    sessionId += 1;
    const activeSession = sessionId;
    clearPauseTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    speakChunkAt(currentChunk, activeSession);
    return;
  }

  setSnapshot({
    ...snapshot,
    rate: currentRate,
  });
}

export function cycleSpeechRate(): SpeechRate {
  const idx = SPEECH_RATES.indexOf(currentRate);
  const next = SPEECH_RATES[(idx + 1) % SPEECH_RATES.length];
  setSpeechRate(next);
  return next;
}

export function subscribeSpeech(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isSpeechActiveFor(
  state: SpeechSnapshot,
  sourceId: string,
  text: string,
  lang: SpeechLang,
): boolean {
  if (state.status === 'idle') return false;
  if (state.sourceId && sourceId) {
    return state.sourceId === sourceId;
  }
  return state.text === text && state.lang === lang;
}

function clearPauseTimer(): void {
  if (pauseKeepAliveTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pauseKeepAliveTimer);
    pauseKeepAliveTimer = null;
  }
}

function attachGlobalLifecycleListeners(): void {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;

  if ('speechSynthesis' in window) {
    // Pre-warm voices on Android Chrome so the first tap finds Telugu voices reliably.
    const initial = window.speechSynthesis.getVoices();
    if (initial.length > 0) voicesLoaded = true;
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      const updated = window.speechSynthesis.getVoices();
      if (updated.length > 0) voicesLoaded = true;
      if (getAvailableVoices('te-IN').length > 0) {
        voiceWarned = false;
      }
      emitVoices();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && snapshot.status !== 'idle') {
      stopSpeech();
    } else if (!document.hidden) {
      refreshVoicesAndCheck();
    }
  });
  window.addEventListener('focus', () => {
    refreshVoicesAndCheck();
  });
  window.addEventListener('pagehide', () => stopSpeech());
  window.addEventListener('beforeunload', () => stopSpeech());
}

/**
 * Splits longer passages into short sentence chunks so Android Chrome never drops
 * long utterances after ~15s and Pause / Resume / Replay respond cleanly.
 */
function splitIntoChunks(rawText: string): string[] {
  const normalized = rawText.replace(/[^\S\r\n]+/g, ' ').trim();
  if (!normalized) return [];

  const parts = normalized
    .split(/(?<=[.!?।])\s+|\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const result: string[] = [];
  for (const part of parts) {
    if (part.length <= 150) {
      result.push(part);
      continue;
    }
    const subParts = part.split(/(?<=[,;:])\s+/);
    let buffer = '';
    for (const sub of subParts) {
      if (buffer && buffer.length + sub.length + 1 > 150) {
        result.push(buffer.trim());
        buffer = sub;
      } else {
        buffer = buffer ? `${buffer} ${sub}` : sub;
      }
    }
    if (buffer.trim()) result.push(buffer.trim());
  }

  return result.length > 0 ? result : [normalized];
}

function speakChunkAt(index: number, activeSession: number): void {
  if (activeSession !== sessionId) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    stopSpeech();
    return;
  }

  if (index >= chunks.length) {
    clearPauseTimer();
    chunks = [];
    chunkToItem = [];
    currentItems = undefined;
    currentStrictLang = false;
    currentChunk = 0;
    setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    return;
  }

  const synth = window.speechSynthesis;
  const chunkText = chunks[index];
  const chunkLang: SpeechLang = currentStrictLang
    ? currentLang
    : /[\u0C00-\u0C7F]/.test(chunkText)
      ? 'te-IN'
      : /[A-Za-z]/.test(chunkText)
        ? 'en-IN'
        : currentLang;
  const match = getBestVoice(chunkLang);
  currentChunk = index;

  setSnapshot({
    status: 'playing',
    sourceId: currentSourceId,
    text: currentText,
    lang: currentLang,
    chunkIndex: index,
    chunkCount: chunks.length,
    itemIndex: index < chunkToItem.length ? chunkToItem[index] : index,
    rate: currentRate,
  });

  try {
    const utter = new SpeechSynthesisUtterance(chunkText);
    utter.lang = match ? normalizeLangTag(match.lang) : chunkLang;
    if (match) utter.voice = match;
    utter.rate = toTtsRate(currentRate);
    utter.pitch = 1.05;

    utter.onend = () => {
      if (activeSession !== sessionId) return;
      if (snapshot.status === 'paused') return;
      speakChunkAt(index + 1, activeSession);
    };

    utter.onerror = (event) => {
      if (activeSession !== sessionId) return;
      if (event.error === 'canceled' || event.error === 'interrupted') return;
      if (index + 1 < chunks.length) {
        speakChunkAt(index + 1, activeSession);
      } else {
        stopSpeech();
      }
    };

    synth.speak(utter);
  } catch {
    playChime('tap');
    stopSpeech();
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime(type: 'tap' | 'success' | 'retry' | 'star' = 'tap'): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playNote = (
    freq: number,
    start: number,
    duration: number,
    gainVal: number,
    wave: OscillatorType,
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };

  if (type === 'tap') {
    playNote(520, now, 0.08, 0.05, 'sine');
  } else if (type === 'success') {
    playNote(523.25, now, 0.14, 0.08, 'triangle');
    playNote(659.25, now + 0.08, 0.16, 0.08, 'triangle');
    playNote(783.99, now + 0.16, 0.24, 0.09, 'triangle');
  } else if (type === 'star') {
    playNote(587.33, now, 0.12, 0.08, 'triangle');
    playNote(739.99, now + 0.07, 0.14, 0.08, 'triangle');
    playNote(880, now + 0.14, 0.16, 0.08, 'triangle');
    playNote(1174.66, now + 0.22, 0.3, 0.09, 'sine');
  } else if (type === 'retry') {
    playNote(280, now, 0.14, 0.06, 'sine');
    playNote(230, now + 0.1, 0.18, 0.06, 'sine');
  }
}

export function stopSpeech(): void {
  sessionId += 1;
  clearPauseTimer();
  chunks = [];
  chunkToItem = [];
  currentItems = undefined;
  currentStrictLang = false;
  currentChunk = 0;
  disposeActiveAudio();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser quirks
    }
  }

  if (snapshot.status !== 'idle') {
    setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
  }
}

export function pauseSpeech(): void {
  if (snapshot.status !== 'playing') return;

  if (activeAudio) {
    try {
      activeAudio.pause();
    } catch {
      // Ignore
    }
    setSnapshot({
      ...snapshot,
      status: 'paused',
      rate: currentRate,
    });
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  sessionId += 1;
  clearPauseTimer();
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
  setSnapshot({
    ...snapshot,
    status: 'paused',
    chunkIndex: currentChunk,
    itemIndex: currentChunk < chunkToItem.length ? chunkToItem[currentChunk] : currentChunk,
    rate: currentRate,
  });
}

export function resumeSpeech(): void {
  if (snapshot.status !== 'paused') return;

  if (activeAudio) {
    const el = activeAudio;
    const activeSession = sessionId;
    try {
      applyAudioPitchPreservation(el);
      el.playbackRate = toAudioPlaybackRate(currentRate);
    } catch {
      // Ignore
    }
    setSnapshot({
      ...snapshot,
      status: 'playing',
      rate: currentRate,
    });
    el.play().catch(() => {
      if (activeSession !== sessionId) return;
      disposeActiveAudio();
      startSpeechSynthesis(
        currentText,
        currentLang,
        currentSourceId,
        activeFallback,
        currentItems,
        currentStrictLang,
      );
    });
    return;
  }

  if (chunks.length === 0) return;
  sessionId += 1;
  const activeSession = sessionId;
  speakChunkAt(currentChunk, activeSession);
}

export function replaySpeech(): void {
  if (!currentText || snapshot.status === 'idle') return;

  if (activeAudio && activeAudioSrc) {
    try {
      activeAudio.currentTime = 0;
      applyAudioPitchPreservation(activeAudio);
      activeAudio.playbackRate = toAudioPlaybackRate(currentRate);
      activeAudio.play().catch(() => {
        disposeActiveAudio();
        startSpeechSynthesis(
          currentText,
          currentLang,
          currentSourceId,
          activeFallback,
          currentItems,
          currentStrictLang,
        );
      });
      setSnapshot({
        ...snapshot,
        status: 'playing',
        rate: currentRate,
      });
      return;
    } catch {
      disposeActiveAudio();
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  sessionId += 1;
  clearPauseTimer();
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
  if (chunks.length === 0) {
    chunks = splitIntoChunks(currentText);
    chunkToItem = chunks.map((_, idx) => idx);
  }
  currentChunk = 0;
  speakChunkAt(0, sessionId);
}

function startSpeechSynthesis(
  clean: string,
  lang: SpeechLang,
  sourceId: string | null,
  onFallback?: (message: string) => void,
  items?: string[],
  strictLang = false,
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    playChime('tap');
    if (onFallback) {
      onFallback('ఈ పరికరంలో వాయిస్ సదుపాయం అందుబాటులో లేదు.');
    }
    if (snapshot.status !== 'idle') {
      setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    }
    return;
  }

  const synth = window.speechSynthesis;
  const match = getBestVoice(lang);
  if (!match && lang.startsWith('te')) {
    playChime('tap');
    if (!voiceWarned && onFallback) {
      voiceWarned = true;
      onFallback(
        'తెలుగు వాయిస్ కోసం: ఫోన్ సెట్టింగ్స్ → Text-to-speech లో Telugu ప్యాక్ డౌన్‌లోడ్ చేయండి.',
      );
    }
    if (snapshot.status !== 'idle') {
      setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    }
    return;
  }

  let nextChunks: string[] = [];
  let nextChunkToItem: number[] = [];

  if (items && items.length > 0) {
    for (let i = 0; i < items.length; i += 1) {
      const subChunks = splitIntoChunks(items[i] ?? '');
      for (const sc of subChunks) {
        if (normalizeSpeechText(sc, lang)) {
          nextChunks.push(sc);
          nextChunkToItem.push(i);
        }
      }
    }
  } else {
    nextChunks = splitIntoChunks(clean);
    nextChunkToItem = nextChunks.map((_, idx) => idx);
  }

  if (nextChunks.length === 0) {
    chunks = [];
    chunkToItem = [];
    currentItems = undefined;
    currentStrictLang = false;
    currentChunk = 0;
    setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    return;
  }

  sessionId += 1;
  const activeSession = sessionId;
  clearPauseTimer();
  try {
    synth.cancel();
  } catch {
    // Ignore
  }

  currentText = clean;
  currentLang = lang;
  currentSourceId = sourceId;
  currentItems = items;
  currentStrictLang = strictLang;
  activeFallback = onFallback;
  chunks = nextChunks;
  chunkToItem = nextChunkToItem;
  currentChunk = 0;

  speakChunkAt(0, activeSession);
}

function startAudioFile(
  audioSrc: string,
  clean: string,
  lang: SpeechLang,
  sourceId: string | null,
  onFallback?: (message: string) => void,
): void {
  sessionId += 1;
  const activeSession = sessionId;
  clearPauseTimer();
  disposeActiveAudio();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  currentText = clean;
  currentLang = lang;
  currentSourceId = sourceId;
  activeFallback = onFallback;
  chunks = [];
  currentChunk = 0;

  try {
    const audio = new Audio(audioSrc);
    audio.preload = 'auto';
    applyAudioPitchPreservation(audio);
    audio.playbackRate = toAudioPlaybackRate(currentRate);
    activeAudio = audio;
    activeAudioSrc = audioSrc;

    let fellBack = false;
    const fallbackToTts = () => {
      if (fellBack || activeSession !== sessionId) return;
      fellBack = true;
      disposeActiveAudio();
      startSpeechSynthesis(clean, lang, sourceId, onFallback);
    };

    audio.onended = () => {
      if (activeSession !== sessionId) return;
      disposeActiveAudio();
      setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    };

    audio.onerror = () => {
      fallbackToTts();
    };

    setSnapshot({
      status: 'playing',
      sourceId,
      text: clean,
      lang,
      chunkIndex: 0,
      chunkCount: 1,
      itemIndex: 0,
      rate: currentRate,
    });

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        if (activeSession !== sessionId) return;
        if ((err as DOMException)?.name === 'AbortError') return;
        fallbackToTts();
      });
    }
  } catch {
    disposeActiveAudio();
    startSpeechSynthesis(clean, lang, sourceId, onFallback);
  }
}

export function speakText(
  text: string,
  lang: SpeechLang = 'te-IN',
  onFallback?: (message: string) => void,
  options?: SpeakOptions,
): void {
  attachGlobalLifecycleListeners();
  if (muted) {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('dmb-sound-muted'));
    return;
  }
  const clean = text.trim() || (options?.items ? options.items.filter(Boolean).join(' ').trim() : '');
  if (!clean) return;

  const sourceId = options?.sourceId ?? null;

  const isSameActive =
    snapshot.status !== 'idle' && isSpeechActiveFor(snapshot, sourceId ?? '', clean, lang);

  if (options?.toggle !== false && isSameActive) {
    if (snapshot.status === 'playing') {
      pauseSpeech();
      return;
    }
    if (snapshot.status === 'paused') {
      resumeSpeech();
      return;
    }
  }

  if (options?.interrupt === false && snapshot.status !== 'idle') {
    return;
  }

  if (options?.audioSrc) {
    startAudioFile(options.audioSrc, clean, lang, sourceId, onFallback);
    return;
  }

  disposeActiveAudio();
  startSpeechSynthesis(clean, lang, sourceId, onFallback, options?.items, !!options?.strictLang);
}

export function splitTeluguGraphemes(word: string): string[] {
  if (!word) return [];
  const clean = word.trim();
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('te', {granularity: 'grapheme'});
    return [...seg.segment(clean)].map((part) => part.segment);
  }
  return Array.from(clean);
}

attachGlobalLifecycleListeners();
