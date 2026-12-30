import {ChevronDown, ChevronUp} from 'lucide-react';
import React, {useId, useState} from 'react';
import {useSpeechState} from '../../hooks/useSpeechState';
import {assetUrl} from '../../lib/assetUrl';
import {isAppMuted, playChime, speakText} from '../../lib/audio';
import {cleanVerseForSpeech, stripPageRefs} from '../../lib/displayText';
import type {AppLang} from '../../types/curriculum';
import type {TextbookCard} from '../../types/textbook';
import {KidVoiceBar} from '../KidVoiceBar';
import {SpeakButton} from '../SpeakButton';
import {SuriCheerSticker} from '../SuriCheerSticker';

type RhymeProps = {
  card: Extract<TextbookCard, {type: 'rhyme'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const RhymeCard: React.FC<RhymeProps> = ({card, lang, onComplete, isDone, onToast}) => {
  const [showOutcomes, setShowOutcomes] = useState(false);
  const voiceId = useId();
  const altVoiceId = `${voiceId}-en`;
  const speech = useSpeechState();
  const speechLines = card.lines.map(cleanVerseForSpeech);
  const isPoemPlaying =
    (speech.sourceId === voiceId || speech.sourceId === altVoiceId) && speech.status !== 'idle';
  const isTe = lang === 'te-IN';

  const speakSingleLine = (line: string, idx: number) => {
    const clean = cleanVerseForSpeech(line);
    if (!clean) return;
    if (isAppMuted()) {
      onToast(
        isTe
          ? '🔇 పైనున్న స్పీకర్ బటన్ ఆన్ చేయండి!'
          : '🔇 Turn on the speaker button at the top!',
      );
      window.dispatchEvent(new Event('dmb-sound-muted'));
      return;
    }
    playChime('tap');
    speakText(clean, lang, onToast, {sourceId: `${voiceId}-line-${idx}`, toggle: true});
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#1b7a45]">
              {isTe ? 'అక్షరాలు' : 'Focus'}: {card.focusLetters.join(', ')}
            </p>
            <h3 className="text-xl font-extrabold text-[#17302b]">{stripPageRefs(card.title)}</h3>
          </div>
          <KidVoiceBar
            items={speechLines}
            lang={lang}
            sourceId={voiceId}
            secondarySourceId={altVoiceId}
            labelTe="గేయం వినండి"
            labelEn="Listen"
            onToast={onToast}
          />
        </div>
        <SuriCheerSticker
          compact
          tone="cheer"
          message={
            isTe
              ? 'మెరుస్తున్న పంక్తిని చూస్తూ వినండి! ఏ పంక్తినైనా నొక్కి మళ్ళీ వినవచ్చు.'
              : 'Follow the glowing line as I sing, or tap any line!'
          }
        />
      </div>

      {/* Collapsible Learning Outcomes (clean for kids, available for teachers/parents) */}
      <div className="rounded-2xl border border-[#d6e8dc] bg-[#f6fbf7]">
        <button
          type="button"
          onClick={() => setShowOutcomes((v) => !v)}
          className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-extrabold text-[#2b5240] cursor-pointer"
        >
          <span>అభ్యసన ఫలితాలు (Learning Outcomes · {card.outcomes.length})</span>
          {showOutcomes ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
        </button>
        {showOutcomes && (
          <ul className="space-y-1 border-t border-[#dcece2] px-4 py-3 text-xs leading-relaxed text-[#2f4d3f]">
            {card.outcomes.map((o, i) => (
              <li key={i}>• {o}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Rhyme verses with exact itemIndex karaoke highlight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 rounded-2xl border border-[#eadfbe] bg-[#fffdf7] p-4">
        {card.lines.map((line, idx) => {
          const isLineActive =
            (isPoemPlaying && idx === speech.itemIndex) ||
            (speech.sourceId === `${voiceId}-line-${idx}` && speech.status !== 'idle');
          return (
            <button
              key={idx}
              type="button"
              onClick={() => speakSingleLine(line, idx)}
              className={`text-left rounded-xl px-2.5 py-1.5 text-sm sm:text-base font-bold active:scale-[0.99] transition cursor-pointer ${
                isLineActive
                  ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422]'
                  : 'text-[#17302b] hover:bg-[#fff3cc]'
              }`}
            >
              {isLineActive ? '🔊 ' : ''}
              {line}
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#d6e8dc] bg-white p-1.5">
        <img
          src={assetUrl(card.image)}
          alt={card.imageCaption ?? card.title}
          referrerPolicy="no-referrer"
          className="mx-auto max-h-72 w-full rounded-xl object-contain"
        />
        {card.imageCaption && (
          <p className="mt-1.5 text-center text-xs font-extrabold text-[#1b7a45]">
            {card.imageCaption}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="w-full rounded-2xl bg-[#1b7a45] py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 cursor-pointer"
      >
        {isDone ? '✅ గేయం పూర్తయింది' : 'గేయం పాడాను · చదివాను ⭐'}
      </button>
    </div>
  );
};

type ListenStoryProps = {
  card: Extract<TextbookCard, {type: 'listen-story'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const ListenStoryCard: React.FC<ListenStoryProps> = ({
  card,
  lang,
  onComplete,
  isDone,
  onToast,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const voiceId = useId();
  const altVoiceId = `${voiceId}-alt`;
  const speech = useSpeechState();
  const storyLines = card.story ?? [];
  const mainItems = storyLines.length > 0 ? storyLines : card.prompts;
  const isStoryReading =
    (speech.sourceId === voiceId || speech.sourceId === altVoiceId) && speech.status !== 'idle';
  const isTe = lang === 'te-IN';

  const handleSelect = (qId: string, idx: number, correctIdx: number) => {
    setAnswers((prev) => ({...prev, [qId]: idx}));
    if (idx === correctIdx) {
      playChime('success');
      onToast('శభాష్! సరైన సమాధానం 🌟');
    } else {
      playChime('retry');
      onToast('మళ్ళీ కథ చదివి ప్రయత్నించండి!');
    }
  };

  const speakLine = (line: string, lineId: string) => {
    if (isAppMuted()) {
      onToast(
        isTe
          ? '🔇 పైనున్న స్పీకర్ బటన్ ఆన్ చేయండి!'
          : '🔇 Turn on the speaker button at the top!',
      );
      window.dispatchEvent(new Event('dmb-sound-muted'));
      return;
    }
    playChime('tap');
    speakText(line, lang, onToast, {sourceId: lineId, toggle: true});
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="min-w-0 flex-1 text-lg font-extrabold text-[#17302b]">
            {stripPageRefs(card.title)}
          </h3>
          <KidVoiceBar
            items={mainItems}
            lang={lang}
            sourceId={voiceId}
            secondarySourceId={altVoiceId}
            labelTe="కథ వినండి"
            labelEn="Listen"
            onToast={onToast}
          />
        </div>
        <SuriCheerSticker
          compact
          tone="cheer"
          message={
            isTe
              ? 'స్పీకర్ నొక్కి మెరుస్తున్న పంక్తిని చూస్తూ వినండి!'
              : 'Tap the speaker and follow the glowing line as you listen!'
          }
        />
      </div>

      <ul className="space-y-1.5 rounded-2xl border border-[#e3efe7] bg-[#f6fbf7] p-3.5 text-sm font-semibold text-[#234135]">
        {card.prompts.map((p, i) => {
          const isPromptActive =
            isStoryReading && storyLines.length === 0 && i === speech.itemIndex;
          return (
            <li
              key={i}
              className={`rounded-xl px-2 py-1 transition ${
                isPromptActive ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] font-bold' : ''
              }`}
            >
              {isPromptActive ? '🔊 ' : '• '}
              {p}
            </li>
          );
        })}
      </ul>

      <div className="overflow-hidden rounded-2xl border border-[#d6e8dc] bg-white p-1.5">
        <img
          src={assetUrl(card.image)}
          alt={card.imageAlt}
          referrerPolicy="no-referrer"
          className="mx-auto max-h-64 w-full rounded-xl object-contain"
        />
      </div>

      {storyLines.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-[#eadfbe] bg-[#fffdf7] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-extrabold text-[#7d5200]">
              {isTe ? 'చిత్రకథ' : 'Story'}
            </h4>
            <KidVoiceBar
              items={storyLines}
              lang={lang}
              sourceId={voiceId}
              secondarySourceId={altVoiceId}
              labelTe="కథ వినండి"
              labelEn="Read Story"
              onToast={onToast}
            />
          </div>
          <div className="space-y-1.5">
            {storyLines.map((line, i) => {
              const lineId = `${voiceId}-story-${i}`;
              const isLineActive =
                (isStoryReading && i === speech.itemIndex) ||
                (speech.sourceId === lineId && speech.status !== 'idle');
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => speakLine(line, lineId)}
                  className={`block w-full rounded-xl px-2.5 py-1.5 text-left text-sm sm:text-base leading-relaxed transition cursor-pointer ${
                    isLineActive
                      ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] font-bold'
                      : 'text-[#17302b] hover:bg-[#fff3cc]'
                  }`}
                >
                  {isLineActive ? '🔊 ' : ''}
                  {line}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {card.questions && card.questions.length > 0 && (
        <div className="space-y-3">
          {card.questions.map((q) => {
            const picked = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-[#d6e8dc] bg-white p-3.5 space-y-2"
              >
                <p className="text-sm font-extrabold text-[#17302b]">{q.prompt}</p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    const isCorrect = idx === q.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelect(q.id, idx, q.correctIndex)}
                        className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border transition cursor-pointer min-h-[40px] ${
                          isPicked && isCorrect
                            ? 'bg-[#e6f4ea] border-[#1b7a45] text-[#11522e]'
                            : isPicked && !isCorrect
                              ? 'bg-[#fdecef] border-[#c93b63] text-[#8d1e3e]'
                              : 'bg-[#f6fbf7] border-[#cfe4d6] text-[#17302b] hover:bg-[#e6f4ea]'
                        }`}
                      >
                        {isPicked ? (isCorrect ? '✓ ' : '✗ ') : ''}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onComplete}
        className="w-full rounded-2xl bg-[#1b7a45] py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'మాట్లాడాను · పూర్తి ⭐'}
      </button>
    </div>
  );
};

type ReadCircleProps = {
  card: Extract<TextbookCard, {type: 'read-circle'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const ReadCircleCard: React.FC<ReadCircleProps> = ({
  card,
  lang,
  onComplete,
  isDone,
  onToast,
}) => {
  const [found, setFound] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-[#17302b]">{stripPageRefs(card.title)}</h3>
          <p className="text-xs font-medium text-[#4f6a5c] mt-0.5">{card.instruction}</p>
        </div>
        <SpeakButton text={card.instruction} lang={lang} onToast={onToast} size="sm" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {card.sentences.map((s, si) => {
          const words = s.text.split(' ');
          return (
            <div
              key={si}
              className="rounded-2xl border border-[#d6e8dc] bg-[#fffdf7] p-3 space-y-2.5"
            >
              <img
                src={assetUrl(s.image)}
                alt={s.alt}
                referrerPolicy="no-referrer"
                className="mx-auto h-40 w-full rounded-xl object-contain bg-white border border-[#e6efe9]"
              />
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {words.map((w, wi) => {
                  const clean = w.replace(/[.,!?]/g, '');
                  const isTarget = card.targetWords.includes(clean);
                  const key = `${si}-${wi}`;
                  const circled = !!found[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        speakText(clean, lang, onToast);
                        if (isTarget) {
                          setFound((prev) => ({...prev, [key]: true}));
                          playChime('success');
                          onToast(`చక్కగా గుర్తించావు: ${clean} ⭕`);
                        } else {
                          playChime('tap');
                        }
                      }}
                      className={`px-2 py-1 text-base font-extrabold transition cursor-pointer ${
                        circled
                          ? 'rounded-full border-2 border-[#c93b63] bg-[#ffeef3] text-[#a32248]'
                          : 'rounded-lg text-[#17302b] hover:bg-[#eef7f1]'
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="w-full rounded-2xl bg-[#1b7a45] py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'అన్నీ గుర్తించాను ⭐'}
      </button>
    </div>
  );
};
