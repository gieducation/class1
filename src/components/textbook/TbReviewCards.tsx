import {ArrowRight, PencilLine} from 'lucide-react';
import React, {useEffect, useId, useRef, useState} from 'react';
import {useSpeechState} from '../../hooks/useSpeechState';
import {assetUrl} from '../../lib/assetUrl';
import {isAppMuted, playChime, speakText} from '../../lib/audio';
import {
  isBilingualText,
  splitBilingualForSpeech,
} from '../../lib/bilingualText';
import {
  dispatchAppToast,
  hasTeluguScript,
  splitBilingualParen,
  stripPageRefs,
} from '../../lib/displayText';
import type {AppLang} from '../../types/curriculum';
import type {TextbookCard} from '../../types/textbook';
import {KidVoiceBar} from '../KidVoiceBar';
import {SpeakButton} from '../SpeakButton';
import {SuriCheerSticker} from '../SuriCheerSticker';

type CheckProps = {
  card: Extract<TextbookCard, {type: 'tb-check'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const TbCheckCard: React.FC<CheckProps> = ({card, lang, onComplete, isDone, onToast}) => {
  const [mcqState, setMcqState] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-extrabold text-[#17302b]">{card.title}</h3>
        <p className="text-xs font-medium text-[#4f6a5c] mt-0.5">{card.subtitle}</p>
      </div>

      <div className="space-y-3">
        {card.items.map((item) => {
          if (item.kind === 'mcq') {
            const picked = mcqState[item.id];
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#d6e8dc] bg-[#fffdf7] p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-[180px] flex-1 text-sm font-extrabold text-[#17302b]">
                    <span className="text-[#1b7a45] tabular-nums mr-1.5">{item.number})</span>
                    {item.prompt}
                  </p>
                  <SpeakButton text={item.prompt} lang={lang} onToast={onToast} size="sm" showSpeed={false} />
                </div>
                {item.image && (
                  <img
                    src={assetUrl(item.image)}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-24 w-24 rounded-xl bg-white object-contain border border-[#e3efe7]"
                  />
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {item.options.map((opt, oi) => {
                    const isPicked = picked === oi;
                    const isCorrect = oi === item.correctIndex;
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => {
                          setMcqState((prev) => ({...prev, [item.id]: oi}));
                          if (isCorrect) {
                            playChime('success');
                            onToast('శభాష్! సరైన సమాధానం 🌟');
                          } else {
                            playChime('retry');
                            onToast('మళ్ళీ ఆలోచించి ప్రయత్నించండి!');
                          }
                        }}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                          isPicked && isCorrect
                            ? 'bg-[#e6f4ea] border-[#1b7a45] text-[#11522e]'
                            : isPicked && !isCorrect
                              ? 'bg-[#fdecef] border-[#c93b63] text-[#8d1e3e]'
                              : 'bg-white border-[#cfe4d6] text-[#17302b] hover:bg-[#eef7f1]'
                        }`}
                      >
                        {opt.image && (
                          <img
                            src={assetUrl(opt.image)}
                            alt={opt.label}
                            referrerPolicy="no-referrer"
                            className="h-20 w-20 rounded-lg object-contain"
                          />
                        )}
                        <span>
                          {isPicked ? (isCorrect ? '✓ ' : '✗ ') : ''}
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          if (item.kind === 'grid-build') {
            const isOpen = !!revealed[item.id];
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#d6e8dc] bg-[#fffdf7] p-3.5 space-y-2.5"
              >
                <p className="text-sm font-extrabold text-[#17302b]">
                  <span className="text-[#1b7a45] tabular-nums mr-1.5">{item.number})</span>
                  {item.prompt}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {item.letters.map((ch, li) => (
                    <button
                      key={li}
                      type="button"
                      onClick={() => speakText(ch, lang, onToast)}
                      className="rounded-lg border border-[#c9a384] bg-white px-3 py-1.5 text-base font-extrabold text-[#17302b] cursor-pointer"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRevealed((prev) => ({...prev, [item.id]: true}));
                    playChime('tap');
                    speakText(item.hintAnswers.join(', '), lang, onToast);
                  }}
                  className="rounded-xl bg-[#fff3cc] border border-[#e6b422] px-3 py-1.5 text-xs font-extrabold text-[#5a3b00] cursor-pointer"
                >
                  {isOpen ? `ఉదాహరణలు: ${item.hintAnswers.join(', ')}` : 'ఉదాహరణ పదాలు చూడండి'}
                </button>
              </div>
            );
          }

          if (item.kind === 'picture-pair') {
            const isOpen = !!revealed[item.id];
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-[#d6e8dc] bg-[#fffdf7] p-3.5 space-y-2.5"
              >
                <p className="text-sm font-extrabold text-[#17302b]">
                  <span className="text-[#1b7a45] tabular-nums mr-1.5">{item.number})</span>
                  {item.prompt}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {item.pairs.map((p, pi) => (
                    <button
                      key={pi}
                      type="button"
                      onClick={() => {
                        setRevealed((prev) => ({...prev, [item.id]: true}));
                        playChime('tap');
                        speakText(p.answer, lang, onToast);
                      }}
                      className="rounded-xl border border-[#e3efe7] bg-white p-2 text-center space-y-1.5 cursor-pointer hover:border-[#1b7a45]"
                    >
                      <img
                        src={assetUrl(p.image)}
                        alt={p.answer}
                        referrerPolicy="no-referrer"
                        className="mx-auto h-24 w-full object-contain"
                      />
                      <span className="block text-sm font-extrabold text-[#1b7a45]">
                        {isOpen ? p.answer : 'నొక్కి పేరు చూడండి'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          }

          const isOpen = !!revealed[item.id];
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-[#d6e8dc] bg-[#fffdf7] p-3.5 space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-[180px] flex-1 text-sm font-extrabold text-[#17302b]">
                  <span className="text-[#1b7a45] tabular-nums mr-1.5">{item.number})</span>
                  {item.prompt}
                </p>
                <SpeakButton text={item.prompt} lang={lang} onToast={onToast} size="sm" showSpeed={false} />
              </div>
              <button
                type="button"
                onClick={() => {
                  setRevealed((prev) => ({...prev, [item.id]: true}));
                  playChime('success');
                  speakText(item.answer, lang, onToast);
                }}
                className="rounded-xl bg-[#e6f4ea] border border-[#b9dfc6] px-3 py-1.5 text-xs sm:text-sm font-bold text-[#11522e] cursor-pointer text-left"
              >
                {isOpen ? item.answer : 'సమాధానం చూడండి'}
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="w-full rounded-2xl bg-[#1b7a45] py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'నేను నేర్చుకున్నాను ⭐'}
      </button>
    </div>
  );
};

type DomainProps = {
  card: Extract<TextbookCard, {type: 'domain-map'}>;
  onComplete: () => void;
  isDone: boolean;
  onToast?: (msg: string) => void;
};

export const DomainMapCard: React.FC<DomainProps> = ({card, onComplete, isDone, onToast}) => {
  const tableId = useId();
  const tableEnId = `${tableId}-en`;
  const speech = useSpeechState();
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const notify = onToast ?? dispatchAppToast;

  const isBiCard = card.rows.some(
    (r) =>
      !!splitBilingualParen(r.domain) ||
      !!splitBilingualParen(r.activity) ||
      isBilingualText(r.domain) ||
      isBilingualText(r.activity),
  );
  const allText = card.rows.map((r) => `${r.domain} ${r.activity}`).join(' ');
  const isTeluguOnly = !isBiCard && hasTeluguScript(allText);
  const resolvedLang: AppLang = isTeluguOnly || isBiCard ? 'te-IN' : 'en-IN';

  const rowPlainItems = card.rows.map((r) => `${r.domain}. ${r.activity}`);
  const extractPart = (text: string, target: 'te' | 'en') => {
    const dp = splitBilingualParen(text);
    if (dp) return target === 'te' ? dp.te : dp.en;
    if (isBilingualText(text)) {
      const sp = splitBilingualForSpeech(text);
      return target === 'te' ? sp.te : sp.en;
    }
    if (target === 'te') return hasTeluguScript(text) ? text : '';
    return hasTeluguScript(text) ? '' : text;
  };
  const teItems = isBiCard
    ? card.rows.map((r) =>
        [extractPart(r.domain, 'te'), extractPart(r.activity, 'te')].filter(Boolean).join('. '),
      )
    : undefined;
  const enItems = isBiCard
    ? card.rows.map((r) =>
        [extractPart(r.domain, 'en'), extractPart(r.activity, 'en')].filter(Boolean).join('. '),
      )
    : undefined;

  const isTableReading =
    (speech.sourceId === tableId || speech.sourceId === tableEnId) && speech.status !== 'idle';

  const activeRowIdx = (() => {
    if (isTableReading && speech.itemIndex >= 0 && speech.itemIndex < card.rows.length) {
      return speech.itemIndex;
    }
    if (speech.status !== 'idle' && speech.sourceId?.startsWith(`${tableId}-row-`)) {
      const parsed = Number(speech.sourceId.slice(`${tableId}-row-`.length));
      if (Number.isInteger(parsed) && parsed >= 0 && parsed < card.rows.length) return parsed;
    }
    return -1;
  })();

  useEffect(() => {
    if (activeRowIdx >= 0) {
      rowRefs.current[activeRowIdx]?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    }
  }, [activeRowIdx]);

  const handleRowTap = (rowIdx: number) => {
    const row = card.rows[rowIdx];
    const rowSourceId = `${tableId}-row-${rowIdx}`;
    const dp = splitBilingualParen(row.domain);
    const speakLang: AppLang = isTeluguOnly
      ? 'te-IN'
      : isBiCard
        ? 'te-IN'
        : dp
          ? 'en-IN'
          : hasTeluguScript(`${row.domain} ${row.activity}`)
            ? 'te-IN'
            : 'en-IN';
    const speakPayload = isTeluguOnly
      ? `${row.domain}. ${row.activity}`
      : isBiCard
        ? teItems?.[rowIdx] || `${row.domain}. ${row.activity}`
        : dp
          ? `${dp.en}. ${row.activity}`
          : `${row.domain}. ${row.activity}`;

    if (isAppMuted()) {
      notify(
        speakLang === 'te-IN'
          ? '🔇 పైనున్న స్పీకర్ బటన్ ఆన్ చేయండి!'
          : '🔇 Turn on the speaker button at the top!',
      );
      window.dispatchEvent(new Event('dmb-sound-muted'));
      return;
    }
    playChime('tap');
    speakText(speakPayload, speakLang, notify, {
      sourceId: rowSourceId,
      toggle: true,
      strictLang: isBiCard,
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="min-w-0 flex-1 text-lg font-extrabold text-[#17302b]">
            {stripPageRefs(card.title)}
          </h3>
          <KidVoiceBar
            items={isBiCard ? undefined : rowPlainItems}
            enItems={enItems}
            teItems={teItems}
            lang={resolvedLang}
            sourceId={tableId}
            secondarySourceId={tableEnId}
            labelTe="వినండి"
            labelEn="Listen"
            onToast={notify}
          />
        </div>
        <SuriCheerSticker
          compact
          tone="hint"
          message={
            isBiCard
              ? 'స్పీకర్ నొక్కి మెరుస్తున్న వరుసను వినండి! / Tap a speaker to follow each glowing row!'
              : isTeluguOnly
                ? 'స్పీకర్ నొక్కి మెరుస్తున్న వరుసను చూస్తూ వినండి! ఏ వరుసనైనా నొక్కి వినవచ్చు.'
                : 'Tap the speaker to follow the glowing row, or tap any row to listen!'
          }
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#cfe5d7]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#e6f4ea] text-[#17302b]">
            <tr>
              <th className="px-3 py-2.5 font-extrabold w-2/5">
                {isBiCard
                  ? 'రంగాలు / Domains'
                  : isTeluguOnly
                    ? 'రంగాలు (డొమైన్స్)'
                    : 'Domains'}
              </th>
              <th className="px-3 py-2.5 font-extrabold">
                {isBiCard
                  ? 'అంశాలు / కృత్యాలు / Concepts & Activities'
                  : isTeluguOnly
                    ? 'అంశాలు / భావనలు / కృత్యాలు'
                    : 'Concepts / Activities'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e6f0ea] bg-white">
            {card.rows.map((r, i) => {
              const isRowActive = i === activeRowIdx;
              return (
                <tr
                  key={i}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  onClick={() => handleRowTap(i)}
                  className={`cursor-pointer transition ${
                    isRowActive
                      ? 'bg-[#ffefb3] text-[#4f3300] ring-1 ring-inset ring-[#e6b422]'
                      : 'hover:bg-[#f4fbf6]'
                  }`}
                >
                  <td
                    className={`px-3 py-2.5 font-extrabold align-top ${
                      isRowActive ? 'text-[#4f3300]' : 'text-[#1b7a45]'
                    }`}
                  >
                    {isRowActive ? '🔊 ' : ''}
                    {r.domain}
                  </td>
                  <td
                    className={`px-3 py-2.5 leading-relaxed ${
                      isRowActive ? 'font-bold text-[#4f3300]' : 'text-[#253f35]'
                    }`}
                  >
                    {r.activity}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={onComplete}
        className="w-full rounded-2xl bg-[#1b7a45] py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 cursor-pointer"
      >
        {isDone ? '✅ పాఠ్యపుస్తకం పూర్తయింది' : 'పాఠం పూర్తి చేసాను ⭐'}
      </button>
    </div>
  );
};

type ContinuedProps = {
  card: Extract<TextbookCard, {type: 'continued'}>;
  onGoWorkbook: () => void;
};

export const ContinuedCard: React.FC<ContinuedProps> = ({card, onGoWorkbook}) => (
  <div className="rounded-2xl border-2 border-dashed border-[#e0b84c] bg-[#fffaf0] p-5 text-center space-y-3">
    <p className="text-sm font-extrabold text-[#7a4e00]">
      కొనసాగింపు → {card.nextPartLabel}
    </p>
    <p className="text-xs font-bold text-[#5a4212]">
      రాబోయే అంశాలు: {card.pendingPages}
    </p>
    <p className="text-xs sm:text-sm leading-relaxed text-[#4f3a12]">{card.note}</p>
    <button
      type="button"
      onClick={onGoWorkbook}
      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1b7a45] px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 cursor-pointer"
    >
      <PencilLine className="h-4 w-4" />
      <span>వర్క్‌బుక్ ఆటలు ఆడండి</span>
      <ArrowRight className="h-4 w-4" />
    </button>
  </div>
);
