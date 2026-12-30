import React, {useId, useState} from 'react';
import {useSpeechState} from '../../hooks/useSpeechState';
import {assetUrl} from '../../lib/assetUrl';
import {isAppMuted, playChime, speakText} from '../../lib/audio';
import {dispatchAppToast} from '../../lib/displayText';
import type {AppLang, ReadingPassage} from '../../types/curriculum';
import {KidVoiceBar} from '../KidVoiceBar';
import {SuriCheerSticker} from '../SuriCheerSticker';

interface ReadingActivityProps {
  title: string;
  passage: ReadingPassage;
  lang: AppLang;
  onComplete: () => void;
  onToast?: (msg: string) => void;
}

export const ReadingActivity: React.FC<ReadingActivityProps> = ({
  title,
  passage,
  lang,
  onComplete,
  onToast,
}) => {
  const [answered, setAnswered] = useState<Record<string, boolean>>({});
  const [shake, setShake] = useState<string | null>(null);
  const primaryId = useId();
  const altId = `${primaryId}-alt`;
  const speech = useSpeechState();
  const notify = onToast ?? dispatchAppToast;
  const isReading =
    (speech.sourceId === primaryId || speech.sourceId === altId) && speech.status !== 'idle';
  const isTe = lang === 'te-IN';

  const pick = (qid: string, oi: number, correctIdx: number) => {
    if (answered[qid]) return;
    if (oi === correctIdx) {
      const next = {...answered, [qid]: true};
      setAnswered(next);
      playChime('success');
      if (Object.keys(next).length === passage.questions.length) {
        onComplete();
      }
    } else {
      playChime('retry');
      setShake(`${qid}-${oi}`);
      setTimeout(() => setShake(null), 350);
    }
  };

  const speakLine = (line: string, idx: number) => {
    if (isAppMuted()) {
      notify(
        isTe
          ? '🔇 పైనున్న స్పీకర్ బటన్ ఆన్ చేయండి!'
          : '🔇 Turn on the speaker button at the top!',
      );
      window.dispatchEvent(new Event('dmb-sound-muted'));
      return;
    }
    playChime('tap');
    speakText(line, lang, notify, {sourceId: `${primaryId}-line-${idx}`, toggle: true});
  };

  return (
    <div className="rounded-[22px] bg-white p-4 shadow-[0_3px_14px_rgba(27,122,69,0.12)] space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="min-w-0 flex-1 text-lg font-extrabold text-[#1b7a45]">{title}</h3>
          <KidVoiceBar
            items={passage.lines}
            lang={lang}
            sourceId={primaryId}
            secondarySourceId={altId}
            labelEn="Read"
            labelTe="వినండి"
            onToast={notify}
          />
        </div>
        <SuriCheerSticker
          compact
          tone="cheer"
          message={
            isTe
              ? 'స్పీకర్ నొక్కి మెరుస్తున్న పంక్తిని చూస్తూ వినండి! ఆపై ప్రశ్నలకు జవాబులు ఇవ్వండి.'
              : 'Tap the speaker and follow the glowing line, then answer the questions!'
          }
        />
      </div>

      <div className="rounded-2xl border-2 border-[#cbe5d4] bg-[#f4fbf6] p-4 space-y-2">
        <h4 className="text-xl font-extrabold text-[#1b7a45]">{passage.title}</h4>
        {passage.image && (
          <img
            src={assetUrl(passage.image)}
            alt={passage.title}
            className="mx-auto max-h-48 rounded-xl object-contain bg-white border border-[#dceae1]"
          />
        )}
        <div className="space-y-1.5 text-base font-semibold leading-relaxed text-[#17302b]">
          {passage.lines.map((line, i) => {
            const lineId = `${primaryId}-line-${i}`;
            const isLineActive =
              (isReading && i === speech.itemIndex) ||
              (speech.sourceId === lineId && speech.status !== 'idle');
            return (
              <button
                key={i}
                type="button"
                onClick={() => speakLine(line, i)}
                className={`block w-full rounded-xl px-2.5 py-1.5 text-left transition cursor-pointer ${
                  isLineActive
                    ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] font-bold'
                    : 'hover:bg-[#e6f4ea]'
                }`}
              >
                {isLineActive ? '🔊 ' : ''}
                {line}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {passage.questions.map((q) => {
          const ok = !!answered[q.id];
          return (
            <div key={q.id} className="rounded-2xl border border-[#d4e5da] bg-[#fafdfa] p-3 space-y-2">
              <p className="text-sm font-extrabold text-[#17302b]">{q.prompt}</p>
              <div className="flex flex-wrap gap-2">
                {q.options.map((opt, oi) => (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => pick(q.id, oi, q.correctIndex)}
                    className={`rounded-xl border-2 px-3.5 py-2 text-sm font-bold transition cursor-pointer ${
                      ok && oi === q.correctIndex
                        ? 'border-[#1b7a45] bg-[#1b7a45] text-white'
                        : shake === `${q.id}-${oi}`
                        ? 'animate-shake border-[#e0457b] bg-[#fff0f5]'
                        : 'border-[#c8dfd0] bg-white text-[#17302b]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
