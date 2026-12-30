import {X} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {SpeakButton} from './SpeakButton';
import {stopSpeech} from '../lib/audio';
import {BRAND} from '../lib/brand';

export type BooksGuidePage = 'shelf' | 'telugu' | 'english' | 'maths' | 'player';

interface BooksSuriGuideProps {
  page: BooksGuidePage;
}

const TIPS: Record<BooksGuidePage, {title: string; text: string; lang: 'te-IN' | 'en-IN'}> = {
  shelf: {
    title: 'సూరి సలహా',
    text: 'నచ్చిన పాఠ్యపుస్తకాన్ని నొక్కి పాఠాలు తెరవండి! పైన సెర్చ్ బటన్ నొక్కి ఏ పాఠమైనా వెంటనే వెతకవచ్చు.',
    lang: 'te-IN',
  },
  telugu: {
    title: 'తెలుగు లోగిలి – 1',
    text: 'ప్రతి పాఠంలో నీలం "Text Book" బటన్‌తో చదివి విని, ఆకుపచ్చ "Work Book" బటన్‌తో ఆటలు ఆడి నక్షత్రాలు గెలుచుకోండి!',
    lang: 'te-IN',
  },
  english: {
    title: 'Blossoms – 1',
    text: 'Tap "Text Book" to read and listen aloud, then tap "Work Book" to play fun games and earn stars!',
    lang: 'en-IN',
  },
  maths: {
    title: 'Maths Magic · గణితంతో గమ్మత్తు',
    text: 'ఇంగ్లీష్ & తెలుగు రెండింటిలోనూ గణితం నేర్చుకోవచ్చు! Text Book చదివి Work Book ఆటలతో సాధన చేయండి.',
    lang: 'te-IN',
  },
  player: {
    title: 'సూరి సలహా',
    text: 'స్పీకర్ బటన్ నొక్కి పాఠం వినండి, వేగం మార్చుకోండి. పూర్తి అయ్యాక "తర్వాతి ఆట" లేదా "తర్వాతి పుట" నొక్కండి!',
    lang: 'te-IN',
  },
};

export const BooksSuriGuide: React.FC<BooksSuriGuideProps> = ({page}) => {
  const [open, setOpen] = useState(false);
  const tip = TIPS[page] ?? TIPS.shelf;

  useEffect(() => {
    setOpen(false);
  }, [page]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+58px)] right-3 z-40 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label={tip.title}
          className="w-[260px] rounded-2xl border-2 border-[#d9aa45] bg-[#fffdf5] p-3.5 shadow-xl animate-pop-in"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-extrabold text-[#1b7a45]">{tip.title}</p>
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setOpen(false);
              }}
              aria-label="మూసివేయి"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eef5f0] text-[#355543] hover:bg-[#dcebe1] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#253f35]">
            {tip.text}
          </p>
          <div className="mt-2.5 flex justify-end">
            <SpeakButton text={tip.text} lang={tip.lang} size="sm" />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="సూరి సహాయం"
        aria-expanded={open}
        title="సూరి సహాయం"
        className="h-12 w-12 overflow-hidden rounded-full border-2 border-[#d9aa45] bg-[#fff5d9] shadow-lg active:scale-95 transition cursor-pointer"
      >
        <img src={BRAND.suriImg} alt="సూరి" className="h-full w-full object-cover" />
      </button>
    </div>
  );
};
