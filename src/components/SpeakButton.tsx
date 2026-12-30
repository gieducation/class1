import {Pause, Play, Volume2} from 'lucide-react';
import React, {useId} from 'react';
import {useSpeechState} from '../hooks/useSpeechState';
import {cycleSpeechRate, isSpeechActiveFor, speakText, type SpeechRate} from '../lib/audio';
import {extractSpeechText, isBilingualText} from '../lib/bilingualText';
import {dispatchAppToast} from '../lib/displayText';

interface SpeakButtonProps {
  text: string;
  lang?: 'te-IN' | 'en-IN';
  onToast?: (msg: string) => void;
  label?: string;
  size?: 'sm' | 'md';
  /** Show a single compact tap-to-cycle speed button for poems, guninthalu & long readings. */
  showSpeed?: boolean;
  /** Optional local MP3 URL for songs/pledges; falls back cleanly to speech synthesis if missing. */
  audioSrc?: string;
}

const SPEED_META: Record<SpeechRate, {label: string; title: string; className: string}> = {
  0.5: {
    label: '🐢 నెమ్మది',
    title: 'వేగం: నెమ్మది — మార్చడానికి నొక్కండి',
    className: 'border-[#9ec8eb] bg-[#edf6ff] text-[#184f80] hover:bg-[#dceeff]',
  },
  1: {
    label: '▶ సాధారణం',
    title: 'వేగం: సాధారణం — మార్చడానికి నొక్కండి',
    className: 'border-[#f0c64d] bg-[#fff9e6] text-[#5c3e00] hover:bg-[#ffefc2]',
  },
  1.5: {
    label: '🐇 వేగం',
    title: 'వేగం: వేగం — మార్చడానికి నొక్కండి',
    className: 'border-[#b9dfc6] bg-[#eefaf2] text-[#145a32] hover:bg-[#dff4e6]',
  },
};

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  lang = 'te-IN',
  onToast,
  label,
  size = 'md',
  showSpeed = false,
  audioSrc,
}) => {
  const sourceId = useId();
  const speech = useSpeechState();
  const cleanText = text.trim();
  const notify = onToast ?? dispatchAppToast;
  const speedMeta = SPEED_META[speech.rate] ?? SPEED_META[1];

  const handleSpeedCycle = (e: React.MouseEvent) => {
    e.stopPropagation();
    cycleSpeechRate();
  };

  const speedButton = showSpeed ? (
    <button
      type="button"
      onClick={handleSpeedCycle}
      aria-label={`స్పీడ్ ${speedMeta.label} — మార్చడానికి నొక్కండి`}
      title={speedMeta.title}
      className={`inline-flex items-center justify-center rounded-full border-2 font-extrabold active:scale-95 transition whitespace-nowrap shrink-0 cursor-pointer ${
        label || size === 'md' ? 'min-h-[40px] px-2.5 text-[11px]' : 'min-h-[36px] px-2 text-[11px]'
      } ${speedMeta.className}`}
    >
      {speedMeta.label}
    </button>
  ) : null;

  // Automatically show dual తెలుగు / EN buttons for bilingual text when no single MP3 audioSrc is set.
  if (!audioSrc && isBilingualText(cleanText)) {
    const teText = extractSpeechText(cleanText, 'te-IN');
    const enText = extractSpeechText(cleanText, 'en-IN');
    const teId = `${sourceId}-te`;
    const enId = `${sourceId}-en`;

    const teActive = isSpeechActiveFor(speech, teId, teText, 'te-IN');
    const tePlaying = teActive && speech.status === 'playing';
    const tePaused = teActive && speech.status === 'paused';

    const enActive = isSpeechActiveFor(speech, enId, enText, 'en-IN');
    const enPlaying = enActive && speech.status === 'playing';
    const enPaused = enActive && speech.status === 'paused';

    const pillH = size === 'sm' ? 'h-9 px-2.5 text-[11px]' : 'h-10 px-3 text-xs';

    return (
      <div className="inline-flex flex-wrap items-center gap-1.5 shrink-0">
        {speedButton}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            speakText(teText, 'te-IN', notify, {sourceId: teId, toggle: true, strictLang: true});
          }}
          aria-label={tePlaying ? 'తెలుగు పాజ్' : tePaused ? 'తెలుగు కొనసాగించు' : 'తెలుగులో వినండి'}
          aria-pressed={teActive}
          className={`inline-flex items-center justify-center gap-1 rounded-full font-extrabold text-white shadow-[0_2px_0_rgba(0,0,0,0.18)] active:scale-95 transition whitespace-nowrap cursor-pointer ${pillH} ${
            tePlaying
              ? 'bg-[#c97a16] ring-2 ring-[#f0c64d]'
              : tePaused
                ? 'bg-[#145a32] ring-2 ring-[#8fd4a8]'
                : 'bg-[#1b7a45] hover:bg-[#156337]'
          }`}
        >
          {tePlaying ? (
            <Pause className="h-3.5 w-3.5 shrink-0 fill-current" />
          ) : tePaused ? (
            <Play className="h-3.5 w-3.5 shrink-0 fill-current ml-0.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>తెలుగు</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            speakText(enText, 'en-IN', notify, {sourceId: enId, toggle: true, strictLang: true});
          }}
          aria-label={enPlaying ? 'Pause English' : enPaused ? 'Resume English' : 'Listen in English'}
          aria-pressed={enActive}
          className={`inline-flex items-center justify-center gap-1 rounded-full font-extrabold text-white shadow-[0_2px_0_rgba(0,0,0,0.18)] active:scale-95 transition whitespace-nowrap cursor-pointer ${pillH} ${
            enPlaying
              ? 'bg-[#c97a16] ring-2 ring-[#f0c64d]'
              : enPaused
                ? 'bg-[#1a528a] ring-2 ring-[#9ec8eb]'
                : 'bg-[#2466a8] hover:bg-[#1e5a96]'
          }`}
        >
          {enPlaying ? (
            <Pause className="h-3.5 w-3.5 shrink-0 fill-current" />
          ) : enPaused ? (
            <Play className="h-3.5 w-3.5 shrink-0 fill-current ml-0.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>EN</span>
        </button>
      </div>
    );
  }

  const isActive = isSpeechActiveFor(speech, sourceId, cleanText, lang);
  const isPlaying = isActive && speech.status === 'playing';
  const isPaused = isActive && speech.status === 'paused';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // 1st tap: Play | 2nd tap: Pause | 3rd tap: Resume / Repeat
    speakText(text, lang, notify, {sourceId, toggle: true, audioSrc});
  };

  if (label) {
    const button = (
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold active:scale-[0.97] transition whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer ${
          isPlaying
            ? 'bg-[#e6f7ec] border-[#1b7a45] text-[#145a32] ring-2 ring-[#1b7a45]/25'
            : isPaused
            ? 'bg-[#fff4d4] border-[#d99a0e] text-[#6b4700] ring-2 ring-[#d99a0e]/25'
            : 'bg-[#fff3cc] border-[#e6b422] text-[#5a3b00] hover:bg-[#ffe89e]'
        }`}
        aria-label={isPlaying ? 'పాజ్ చేయి' : isPaused ? 'కొనసాగించు' : label}
        aria-pressed={isActive}
      >
        {isPlaying ? (
          <Pause className="h-4 w-4 shrink-0 fill-current" />
        ) : isPaused ? (
          <Play className="h-4 w-4 shrink-0 fill-current" />
        ) : (
          <Volume2 className="h-4 w-4 shrink-0" />
        )}
        <span>{isPlaying ? 'పాజ్' : isPaused ? 'కొనసాగించు' : label}</span>
      </button>
    );

    if (!speedButton) return button;
    return (
      <div className="inline-flex items-center gap-1.5 shrink-0">
        {speedButton}
        {button}
      </div>
    );
  }

  const iconButton = (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center rounded-full border active:scale-95 transition shrink-0 cursor-pointer ${
        isPlaying
          ? 'bg-[#e6f7ec] border-[#1b7a45] text-[#145a32] ring-2 ring-[#1b7a45]/25'
          : isPaused
          ? 'bg-[#fff4d4] border-[#d99a0e] text-[#6b4700] ring-2 ring-[#d99a0e]/25'
          : 'bg-[#fff3cc] border-[#e6b422] text-[#5a3b00] hover:bg-[#ffe89e]'
      } ${size === 'sm' ? 'h-10 w-10 min-w-[40px]' : 'h-11 w-11 min-w-[44px]'}`}
      aria-label={isPlaying ? 'పాజ్ చేయి' : isPaused ? 'కొనసాగించు' : `వినండి: ${cleanText.slice(0, 24)}`}
      aria-pressed={isActive}
      title={isPlaying ? 'పాజ్' : isPaused ? 'కొనసాగించు' : 'వినండి'}
    >
      {isPlaying ? (
        <Pause className={size === 'sm' ? 'h-4 w-4 fill-current' : 'h-5 w-5 fill-current'} />
      ) : isPaused ? (
        <Play className={size === 'sm' ? 'h-4 w-4 fill-current ml-0.5' : 'h-5 w-5 fill-current ml-0.5'} />
      ) : (
        <Volume2 className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
      )}
    </button>
  );

  if (!speedButton) return iconButton;
  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      {speedButton}
      {iconButton}
    </div>
  );
};
