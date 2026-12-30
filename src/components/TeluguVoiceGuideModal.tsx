import {CheckCircle2, RefreshCw, Volume2, X} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {refreshVoicesAndCheck, speakText, type VoiceCheckSummary} from '../lib/audio';

interface TeluguVoiceGuideModalProps {
  open: boolean;
  onClose: () => void;
  onResolved?: (bestTeLabel: string) => void;
  onToast?: (msg: string) => void;
}

const STEPS = [
  {
    num: 1,
    title: 'ఫోన్ సెట్టింగ్స్ తెరవండి',
    detail: 'Settings → Accessibility / System → Text-to-speech output',
  },
  {
    num: 2,
    title: 'Google వాయిస్ ఎంచుకోండి',
    detail: 'Preferred engine → Speech Services by Google',
  },
  {
    num: 3,
    title: 'తెలుగు డౌన్‌లోడ్ చేయండి',
    detail: '⚙️ Settings → Install voice data → తెలుగు (India)',
  },
];

export const TeluguVoiceGuideModal: React.FC<TeluguVoiceGuideModalProps> = ({
  open,
  onClose,
  onResolved,
  onToast,
}) => {
  const [status, setStatus] = useState<'idle' | 'unsupported' | 'ready' | 'missing'>('idle');
  const [summary, setSummary] = useState<VoiceCheckSummary | null>(null);

  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setSummary(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCheckAndTest = () => {
    const result = refreshVoicesAndCheck();
    setSummary(result);

    if (!result.supported) {
      setStatus('unsupported');
      return;
    }

    if (result.teCount > 0) {
      setStatus('ready');
      speakText('నమస్తే పిల్లలు! తెలుగు వాయిస్ ఇప్పుడు చక్కగా పనిచేస్తోంది.', 'te-IN', onToast, {
        sourceId: 'telugu-voice-guide-test',
        toggle: false,
      });
      onResolved?.(result.bestTeLabel);
      return;
    }

    setStatus('missing');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17302b]/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="te-voice-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] max-h-[90dvh] overflow-y-auto rounded-[28px] border-2 border-[#f0c766] bg-[#fffdf5] p-5 shadow-2xl space-y-4 animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="te-voice-guide-title"
              className="text-lg sm:text-xl font-extrabold text-[#5c3e00] flex items-center gap-2"
            >
              <Volume2 className="h-5 w-5 text-[#c27d00] shrink-0" />
              <span>తెలుగు వాయిస్ సెటప్</span>
            </h2>
            <p className="mt-0.5 text-xs font-bold text-[#7d5a12]">
              ఒక్కసారి ఇన్‌స్టాల్ చేస్తే ఆఫ్‌లైన్‌లో కూడా పనిచేస్తుంది
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="మూసివేయి"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fff1c9] text-[#5c3e00] hover:bg-[#ffe59e] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="rounded-2xl border border-[#f2dca0] bg-[#fff7dc] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[#5c4314]">
          బ్రౌజర్‌లు ఫోన్ వాయిస్ ప్యాక్‌ను ఆటోమేటిక్‌గా డౌన్‌లోడ్ చేయలేవు. ఈ 3 చిన్న స్టెప్స్ చేస్తే యాప్ వెంటనే ఉత్తమ తెలుగు వాయిస్‌ను గుర్తిస్తుంది:
        </p>

        <ol className="space-y-2.5">
          {STEPS.map((step) => (
            <li
              key={step.num}
              className="flex items-start gap-3 rounded-2xl border border-[#ecd9a6] bg-white px-3.5 py-3 shadow-xs"
            >
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ffc83d] text-xs font-extrabold text-[#4a3000]">
                {step.num}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#17302b]">{step.title}</p>
                <p className="mt-0.5 text-xs font-semibold text-[#4f6a5c] break-words">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {status === 'unsupported' && (
          <div className="rounded-2xl border border-[#f0c766] bg-[#fff3cc] px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[#6b4700]">
            ఈ బ్రౌజర్‌లో వాయిస్ సదుపాయం లేదు. దయచేసి Google Chrome లో తెరవండి.
          </div>
        )}

        {status === 'ready' && summary && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#9fd4b2] bg-[#e6f7ec] px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[#145a32]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              తెలుగు వాయిస్ సిద్ధంగా ఉంది! ({summary.bestTeLabel || 'తెలుగు (India)'})
            </span>
          </div>
        )}

        {status === 'missing' && (
          <div className="rounded-2xl border border-[#f0c766] bg-[#fff3cc] px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[#6b4700]">
            ఇంకా తెలుగు వాయిస్ కనిపించలేదు. డౌన్‌లోడ్ పూర్తయిన తర్వాత Chrome ను ఒకసారి మళ్ళీ తెరిచి చెక్ చేయండి.
          </div>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={handleCheckAndTest}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1b7a45] px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#11522e] hover:bg-[#156337] active:translate-y-0.5 active:shadow-none transition cursor-pointer"
          >
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span>మళ్ళీ చెక్ చేసి టెస్ట్ చెయ్యి</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-2xl border border-[#e3d29b] bg-white px-4 py-2 text-xs font-extrabold text-[#5c3e00] hover:bg-[#fff8e1] transition cursor-pointer"
          >
            {status === 'ready' ? 'పూర్తయింది' : 'సరే, తర్వాత చేస్తాను'}
          </button>
        </div>
      </div>
    </div>
  );
};
