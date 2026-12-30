import {Pause, Play, Volume2} from 'lucide-react';
import React, {useId} from 'react';
import {useSpeechState} from '../hooks/useSpeechState';
import {
  cycleSpeechRate,
  isAppMuted,
  isSpeechActiveFor,
  playChime,
  speakText,
  type SpeechRate,
} from '../lib/audio';
import {
  extractSpeechItems,
  extractSpeechText,
  hasBilingualContent,
} from '../lib/bilingualText';
import {dispatchAppToast} from '../lib/displayText';
import type {AppLang} from '../types/curriculum';

export interface KidVoiceBarProps {
  text?: string;
  items?: string[];
  /** Optional parallel English items for bilingual tables (preserving original indices). */
  enItems?: string[];
  /** Optional parallel Telugu items for bilingual tables (preserving original indices). */
  teItems?: string[];
  lang?: AppLang;
  sourceId?: string;
  secondarySourceId?: string;
  labelTe?: string;
  labelEn?: string;
  onToast?: (msg: string) => void;
}

const SPEED_META: Record<
  SpeechRate,
  {te: string; en: string; className: string}
> = {
  0.5: {
    te: '🐢 నెమ్మది',
    en: '🐢 Slow',
    className: 'border-[#9ec8eb] bg-[#edf6ff] text-[#184f80]',
  },
  1: {
    te: '▶ సాధారణం',
    en: '▶ Normal',
    className: 'border-[#f0c64d] bg-[#fff9e6] text-[#5c3e00]',
  },
  1.5: {
    te: '🐇 వేగం',
    en: '🐇 Fast',
    className: 'border-[#b9dfc6] bg-[#eefaf2] text-[#145a32]',
  },
};

export const KidVoiceBar: React.FC<KidVoiceBarProps> = ({
  text,
  items,
  enItems,
  teItems,
  lang = 'te-IN',
  sourceId,
  secondarySourceId,
  labelTe = 'వినండి',
  labelEn = 'Listen',
  onToast,
}) => {
  const autoId = useId();
  const primaryId = sourceId ?? autoId;
  const altId = secondarySourceId ?? `${primaryId}-en`;
  const speech = useSpeechState();
  const notify = onToast ?? dispatchAppToast;

  const explicitEnItems = !!enItems && enItems.some((it) => it.trim().length > 0);
  const explicitTeItems = !!teItems && teItems.some((it) => it.trim().length > 0);
  const autoBi = !explicitEnItems && !explicitTeItems && hasBilingualContent(text, items);
  const showBiPills = (explicitEnItems && explicitTeItems) || autoBi;

  const resolvedText = (text ?? '').trim() || (items ? items.filter(Boolean).join('. ') : '');
  const isTe = lang === 'te-IN';
  const speedMeta = SPEED_META[speech.rate] ?? SPEED_META[1];

  const triggerSpeak = (
    payloadText: string,
    targetLang: AppLang,
    targetSourceId: string,
    targetItems?: string[],
    strictLang = false,
  ) => {
    if (isAppMuted()) {
      notify(
        targetLang === 'te-IN'
          ? '🔇 పైనున్న స్పీకర్ బటన్ ఆన్ చేయండి!'
          : '🔇 Turn on the speaker button at the top!',
      );
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('dmb-sound-muted'));
      }
      return;
    }
    playChime('tap');
    speakText(payloadText, targetLang, notify, {
      sourceId: targetSourceId,
      toggle: true,
      items: targetItems,
      strictLang,
    });
  };

  const handleSpeedCycle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = cycleSpeechRate();
    const nextMeta = SPEED_META[next] ?? SPEED_META[1];
    playChime('tap');
    notify(isTe || showBiPills ? `వేగం: ${nextMeta.te}` : `Speed: ${nextMeta.en}`);
  };

  const renderIcon = (playing: boolean, paused: boolean, className = 'h-4 w-4') => {
    if (playing) return <Pause className={`${className} shrink-0 fill-current`} />;
    if (paused) return <Play className={`${className} shrink-0 fill-current ml-0.5`} />;
    return <Volume2 className={`${className} shrink-0`} />;
  };

  if (showBiPills) {
    const finalTeItems = explicitTeItems
      ? teItems
      : items
        ? extractSpeechItems(items, 'te-IN')
        : undefined;
    const finalEnItems = explicitEnItems
      ? enItems
      : items
        ? extractSpeechItems(items, 'en-IN')
        : undefined;

    const teText = finalTeItems
      ? finalTeItems.filter(Boolean).join('. ')
      : extractSpeechText(resolvedText, 'te-IN');
    const enText = finalEnItems
      ? finalEnItems.filter(Boolean).join('. ')
      : extractSpeechText(resolvedText, 'en-IN');

    const teActive = isSpeechActiveFor(speech, primaryId, teText, 'te-IN');
    const tePlaying = teActive && speech.status === 'playing';
    const tePaused = teActive && speech.status === 'paused';

    const enActive = isSpeechActiveFor(speech, altId, enText, 'en-IN');
    const enPlaying = enActive && speech.status === 'playing';
    const enPaused = enActive && speech.status === 'paused';

    return (
      <div className="inline-flex shrink-0 flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerSpeak(teText, 'te-IN', primaryId, finalTeItems, true);
          }}
          aria-label={tePlaying ? 'తెలుగు పాజ్' : tePaused ? 'తెలుగు కొనసాగించు' : `${labelTe} (తెలుగు)`}
          aria-pressed={teActive}
          className={`inline-flex h-10 items-center justify-center gap-1 rounded-full px-3 text-xs font-extrabold text-white shadow-[0_2px_0_rgba(0,0,0,0.18)] active:scale-95 transition cursor-pointer whitespace-nowrap ${
            tePlaying
              ? 'bg-[#c97a16] ring-2 ring-[#f0c64d]'
              : tePaused
                ? 'bg-[#145a32] ring-2 ring-[#8fd4a8]'
                : 'bg-[#1b7a45] hover:bg-[#156337]'
          }`}
        >
          {renderIcon(tePlaying, tePaused, 'h-3.5 w-3.5')}
          <span>తెలుగు</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerSpeak(enText, 'en-IN', altId, finalEnItems, true);
          }}
          aria-label={enPlaying ? 'Pause English' : enPaused ? 'Resume English' : `${labelEn} (English)`}
          aria-pressed={enActive}
          className={`inline-flex h-10 items-center justify-center gap-1 rounded-full px-3 text-xs font-extrabold text-white shadow-[0_2px_0_rgba(0,0,0,0.18)] active:scale-95 transition cursor-pointer whitespace-nowrap ${
            enPlaying
              ? 'bg-[#c97a16] ring-2 ring-[#f0c64d]'
              : enPaused
                ? 'bg-[#1a528a] ring-2 ring-[#9ec8eb]'
                : 'bg-[#2466a8] hover:bg-[#1e5a96]'
          }`}
        >
          {renderIcon(enPlaying, enPaused, 'h-3.5 w-3.5')}
          <span>EN</span>
        </button>

        <button
          type="button"
          onClick={handleSpeedCycle}
          aria-label={`స్పీడ్: ${speedMeta.te} — మార్చడానికి నొక్కండి`}
          className={`inline-flex h-10 items-center justify-center rounded-full border-2 px-2.5 text-[11px] font-extrabold active:scale-95 transition whitespace-nowrap shadow-[0_2px_0_rgba(0,0,0,0.06)] cursor-pointer ${speedMeta.className}`}
        >
          {speedMeta.te}
        </button>
      </div>
    );
  }

  const isActive = isSpeechActiveFor(speech, primaryId, resolvedText, lang);
  const isPlaying = isActive && speech.status === 'playing';
  const isPaused = isActive && speech.status === 'paused';

  return (
    <div className="inline-flex shrink-0 flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          triggerSpeak(resolvedText, lang, primaryId, items);
        }}
        aria-label={
          isPlaying
            ? isTe
              ? 'పాజ్ చేయి'
              : 'Pause'
            : isPaused
              ? isTe
                ? 'కొనసాగించు'
                : 'Resume'
              : isTe
                ? labelTe
                : labelEn
        }
        aria-pressed={isActive}
        title={isPlaying ? 'పాజ్' : isPaused ? 'కొనసాగించు' : isTe ? labelTe : labelEn}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-[0_2px_0_rgba(0,0,0,0.18)] active:scale-95 transition cursor-pointer ${
          isPlaying
            ? 'bg-[#c97a16] ring-2 ring-[#f0c64d]'
            : isPaused
              ? 'bg-[#2466a8] ring-2 ring-[#9ec8eb]'
              : 'bg-[#1b7a45] hover:bg-[#156337]'
        }`}
      >
        {renderIcon(isPlaying, isPaused, 'h-5 w-5')}
      </button>

      <button
        type="button"
        onClick={handleSpeedCycle}
        aria-label={
          isTe
            ? `వేగం ${speedMeta.te} — మార్చడానికి నొక్కండి`
            : `Speed ${speedMeta.en} — tap to change`
        }
        className={`inline-flex h-10 items-center justify-center rounded-full border-2 px-2.5 text-[11px] font-extrabold active:scale-95 transition whitespace-nowrap shadow-[0_2px_0_rgba(0,0,0,0.06)] cursor-pointer ${speedMeta.className}`}
      >
        {isTe ? speedMeta.te : speedMeta.en}
      </button>
    </div>
  );
};
