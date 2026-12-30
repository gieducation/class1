import {Square, Volume2, X} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {useSpeechState} from '../hooks/useSpeechState';
import {
  cycleSpeechRate,
  getSpeechSnapshot,
  isAppMuted,
  playChime,
  speakText,
  stopSpeech,
  type SpeechRate,
} from '../lib/audio';
import {BRAND} from '../lib/brand';
import {dispatchAppToast} from '../lib/displayText';

export type BooksGuidePage = 'shelf' | 'telugu' | 'english' | 'maths' | 'player';

interface BooksGuideTips {
  title: string;
  lines: [string, string];
  lang: 'te-IN' | 'en-IN';
}

const GUIDE_SOURCE_ID = 'books-suri-guide';

const SPEED_META: Record<SpeechRate, {label: string; className: string}> = {
  0.5: {
    label: '🐢 నెమ్మది',
    className: 'border-[#9ec8eb] bg-[#edf6ff] text-[#184f80]',
  },
  1: {
    label: '▶ సాధారణం',
    className: 'border-[#f0c64d] bg-[#fff9e6] text-[#5c3e00]',
  },
  1.5: {
    label: '🐇 వేగం',
    className: 'border-[#b9dfc6] bg-[#eefaf2] text-[#145a32]',
  },
};

const TIPS: Record<BooksGuidePage, BooksGuideTips> = {
  shelf: {
    title: 'సూరి · సుబ్బు సహాయం',
    lines: [
      'నచ్చిన పాఠ్యపుస్తకాన్ని నొక్కి పాఠాలు తెరవండి! పైన సెర్చ్ బటన్ నొక్కి ఏ పాఠమైనా వెంటనే వెతకవచ్చు.',
      'మీరు చివరగా చదివిన పాఠాన్ని "మళ్ళీ చదువుదాం" కార్డుతో ఒకే ట్యాప్‌లో కొనసాగించవచ్చు!',
    ],
    lang: 'te-IN',
  },
  telugu: {
    title: 'తెలుగు లోగిలి – 1',
    lines: [
      'ప్రతి పాఠంలో నీలం "చదవండి" బటన్‌తో పాఠ్యపుస్తకం చదివి విని నేర్చుకోండి!',
      'ఆపై ఆకుపచ్చ "ఆడండి ⭐" బటన్‌తో వర్క్‌బుక్ ఆటలు ఆడి నక్షత్రాలు గెలుచుకోండి!',
    ],
    lang: 'te-IN',
  },
  english: {
    title: 'Blossoms – 1',
    lines: [
      'Tap blue "Read" to listen aloud with glowing lines and words!',
      'Then tap green "Play ⭐" for Work Book games and earn stars!',
    ],
    lang: 'en-IN',
  },
  maths: {
    title: 'Maths Magic · గణితంతో గమ్మత్తు',
    lines: [
      'ఇంగ్లీష్ & తెలుగు రెండింటిలోనూ గణితం నేర్చుకోవచ్చు! నీలం "చదవండి" తో భావనలు చూడండి.',
      'ఆకుపచ్చ "ఆడండి ⭐" నొక్కి ఆటలతో సాధన చేసి నక్షత్రాలు గెలుచుకోండి!',
    ],
    lang: 'te-IN',
  },
  player: {
    title: 'సూరి · సుబ్బు సహాయం',
    lines: [
      'చిన్న స్పీకర్ బటన్ నొక్కి మెరుస్తున్న పంక్తిని లేదా వరుసను చూస్తూ వినండి!',
      '🐢 నెమ్మది / ▶ సాధారణం / 🐇 వేగం బటన్‌తో మీకు నచ్చిన వేగంలో చదవండి!',
    ],
    lang: 'te-IN',
  },
};

type Point = {x: number; y: number};
const SIZE = 52;
const TOP_MARGIN = 60;
const BOTTOM_MARGIN = 48;

const clamp = (p: Point): Point => ({
  x: Math.max(6, Math.min(window.innerWidth - SIZE - 6, p.x)),
  y: Math.max(TOP_MARGIN, Math.min(window.innerHeight - SIZE - BOTTOM_MARGIN, p.y)),
});

const initialPos = (): Point =>
  clamp({
    x: window.innerWidth - SIZE - 8,
    y: window.innerHeight - SIZE - BOTTOM_MARGIN - 8,
  });

interface BooksSuriGuideProps {
  page: BooksGuidePage;
}

export const BooksSuriGuide: React.FC<BooksSuriGuideProps> = ({page}) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Point>(initialPos);
  const moved = useRef(false);
  const drag = useRef<{start: Point; origin: Point; didMove: boolean} | null>(null);
  const suppressClick = useRef(false);
  const speech = useSpeechState();
  const isActive = speech.sourceId === GUIDE_SOURCE_ID && speech.status !== 'idle';
  const tip = TIPS[page] ?? TIPS.shelf;
  const speedMeta = SPEED_META[speech.rate] ?? SPEED_META[1];

  useEffect(() => {
    setOpen(false);
    if (!moved.current) setPos(initialPos());
    return () => {
      if (getSpeechSnapshot()?.sourceId === GUIDE_SOURCE_ID) {
        stopSpeech();
      }
    };
  }, [page]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (getSpeechSnapshot()?.sourceId === GUIDE_SOURCE_ID) stopSpeech();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    const onResize = () => setPos((p) => (moved.current ? clamp(p) : initialPos()));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const close = () => {
    if (getSpeechSnapshot()?.sourceId === GUIDE_SOURCE_ID) {
      stopSpeech();
    }
    setOpen(false);
  };

  const handleListen = () => {
    if (isActive) {
      stopSpeech();
      return;
    }
    if (isAppMuted()) {
      window.dispatchEvent(new CustomEvent('dmb-sound-muted'));
      dispatchAppToast('🔇 శబ్దం ఆఫ్‌లో ఉంది. పైన ఉన్న స్పీకర్ ఆన్ చేయండి.');
      return;
    }
    speakText(tip.lines.join('\n\n'), tip.lang, dispatchAppToast, {
      sourceId: GUIDE_SOURCE_ID,
      toggle: false,
    });
  };

  const handleSpeedCycle = () => {
    const next = cycleSpeechRate();
    const nextMeta = SPEED_META[next] ?? SPEED_META[1];
    playChime('tap');
    dispatchAppToast(`వేగం: ${nextMeta.label}`);
  };

  return (
    <>
      <button
        type="button"
        aria-label="సూరి సుబ్బు సహాయం — నొక్కండి లేదా జరపండి"
        title="సూరి సుబ్బు సహాయం — నొక్కండి లేదా జరపండి"
        style={{left: pos.x, top: pos.y, width: SIZE, height: SIZE, touchAction: 'none'}}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          suppressClick.current = false;
          drag.current = {start: {x: e.clientX, y: e.clientY}, origin: pos, didMove: false};
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !e.isPrimary) return;
          const dx = e.clientX - d.start.x;
          const dy = e.clientY - d.start.y;
          if (!d.didMove && Math.hypot(dx, dy) < 6) return;
          d.didMove = true;
          moved.current = true;
          setPos(clamp({x: d.origin.x + dx, y: d.origin.y + dy}));
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d || !e.isPrimary) return;
          if (d.didMove) {
            suppressClick.current = true;
            setPos((p) =>
              clamp({
                ...p,
                x: p.x + SIZE / 2 < window.innerWidth / 2 ? 6 : window.innerWidth - SIZE - 6,
              }),
            );
          }
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
          suppressClick.current = true;
        }}
        onClick={() => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          setOpen(true);
        }}
        className="fixed z-40 cursor-grab overflow-hidden rounded-full border-[3px] border-[#d9aa45] bg-[#fff5d9] shadow-[0_4px_14px_rgba(25,76,48,0.3)] active:cursor-grabbing"
      >
        <img
          src={BRAND.suriSubbuImg}
          alt=""
          draggable={false}
          className="pointer-events-none h-full w-full object-cover"
        />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
          onClick={close}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={tip.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85dvh] w-full max-w-[360px] overflow-y-auto rounded-[28px] border-2 border-[#d9b363] bg-gradient-to-b from-[#fff7df] to-white p-4 text-[#17302b] shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-[#1b7a45]">{tip.title}</h2>
              <button
                type="button"
                autoFocus
                aria-label="Close guide"
                onClick={close}
                className="rounded-full bg-white p-2 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <img
              src={BRAND.suriSubbuImg}
              alt="సూరి మరియు సుబ్బు"
              className="mx-auto my-2 h-24 w-32 object-contain"
            />
            <div className="space-y-2">
              {tip.lines.map((line, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-[#d5e8d8] bg-[#f0f9f2] p-3"
                >
                  <p className="text-xs font-extrabold text-[#1b7a45]">
                    {i === 0 ? 'సూరి' : 'సుబ్బు'}
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-relaxed">{line}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleSpeedCycle}
                aria-label={`వేగం ${speedMeta.label} — మార్చడానికి నొక్కండి`}
                className={`inline-flex shrink-0 items-center justify-center rounded-2xl border-2 px-3 py-3 text-xs font-extrabold whitespace-nowrap active:scale-95 transition cursor-pointer ${speedMeta.className}`}
              >
                {speedMeta.label}
              </button>
              <button
                type="button"
                onClick={handleListen}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#1b7a45] px-4 py-3 font-bold text-white cursor-pointer"
              >
                {isActive ? <Square size={18} /> : <Volume2 size={20} />}
                <span>{isActive ? 'ఆపండి' : 'విని తెలుసుకోండి'}</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
