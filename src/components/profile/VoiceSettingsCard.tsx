import {Volume2} from 'lucide-react';
import React, {useCallback, useEffect, useState} from 'react';
import {TeluguVoiceGuideModal} from '../TeluguVoiceGuideModal';
import {useSpeechState} from '../../hooks/useSpeechState';
import {
  SPEECH_RATES,
  areVoicesLoaded,
  getAvailableVoices,
  getBestVoiceLabel,
  getVoicePreference,
  setSpeechRate,
  setVoicePreference,
  speakText,
  subscribeVoices,
  type RankedVoice,
  type SpeechRate,
} from '../../lib/audio';

interface VoiceSettingsCardProps {
  onToast?: (msg: string) => void;
}

const RATE_LABELS: Record<SpeechRate, string> = {
  0.5: '0.5x నెమ్మది',
  1: '1x సాధారణం',
  1.5: '1.5x వేగం',
};

export const VoiceSettingsCard: React.FC<VoiceSettingsCardProps> = ({onToast}) => {
  const speech = useSpeechState();
  const [teVoices, setTeVoices] = useState<RankedVoice[]>([]);
  const [enVoices, setEnVoices] = useState<RankedVoice[]>([]);
  const [tePref, setTePref] = useState<string>(() => getVoicePreference('te-IN'));
  const [enPref, setEnPref] = useState<string>(() => getVoicePreference('en-IN'));
  const [voicesReady, setVoicesReady] = useState<boolean>(() => areVoicesLoaded());
  const [guideOpen, setGuideOpen] = useState(false);

  const refreshVoices = useCallback(() => {
    setVoicesReady(areVoicesLoaded());
    setTeVoices(getAvailableVoices('te-IN'));
    setEnVoices(getAvailableVoices('en-IN'));
    setTePref(getVoicePreference('te-IN'));
    setEnPref(getVoicePreference('en-IN'));
  }, []);

  useEffect(() => {
    refreshVoices();
    const unsub = subscribeVoices(refreshVoices);
    return unsub;
  }, [refreshVoices]);

  const missingTelugu = voicesReady && teVoices.length === 0;

  return (
    <section className="rounded-[24px] border-2 border-[#cbe4d4] bg-white p-4 shadow-sm space-y-3.5">
      <div className="flex items-center gap-2">
        <Volume2 className="h-5 w-5 text-[#1b7a45] shrink-0" />
        <h3 className="text-sm font-extrabold text-[#17302b]">
          🔊 వాయిస్ & వేగం సెట్టింగ్స్
        </h3>
      </div>

      {/* Synced 3-column Speed Picker */}
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-[#4f6a5c]">చదివే వేగం (Reading Speed)</p>
        <div className="grid grid-cols-3 gap-2">
          {SPEECH_RATES.map((rate) => {
            const active = speech.rate === rate;
            return (
              <button
                key={rate}
                type="button"
                onClick={() => setSpeechRate(rate)}
                className={`min-h-[40px] rounded-xl border-2 px-2 text-xs font-extrabold transition cursor-pointer ${
                  active
                    ? 'border-[#1b7a45] bg-[#1b7a45] text-white'
                    : 'border-[#cde3d5] bg-[#f4fbf6] text-[#17302b] hover:bg-[#e6f4ea]'
                }`}
              >
                {RATE_LABELS[rate]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Telugu Voice Dropdown */}
      <div className="space-y-1.5">
        <label htmlFor="voice-te-select" className="block text-xs font-bold text-[#4f6a5c]">
          తెలుగు వాయిస్
        </label>
        <div className="flex items-center gap-2">
          <select
            id="voice-te-select"
            value={tePref}
            onChange={(e) => {
              setVoicePreference('te-IN', e.target.value);
              setTePref(e.target.value);
            }}
            className="min-w-0 flex-1 rounded-xl border border-[#c6e0cf] bg-[#f6fbf7] px-3 py-2 text-xs font-bold text-[#17302b]"
          >
            <option value="">Auto ({getBestVoiceLabel('te-IN')})</option>
            {teVoices.map((item) => (
              <option key={item.voice.voiceURI} value={item.voice.voiceURI}>
                {item.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() =>
              speakText('నమస్తే పిల్లలు! తెలుగు వాయిస్ పరీక్ష.', 'te-IN', onToast, {
                sourceId: 'profile-voice-test-te',
                toggle: false,
              })
            }
            className="shrink-0 rounded-xl border border-[#e6b422] bg-[#fff3cc] px-3 py-2 text-xs font-extrabold text-[#5a3b00] hover:bg-[#ffe89e] cursor-pointer"
          >
            టెస్ట్
          </button>
        </div>
      </div>

      {/* English Voice Dropdown */}
      <div className="space-y-1.5">
        <label htmlFor="voice-en-select" className="block text-xs font-bold text-[#4f6a5c]">
          English Voice
        </label>
        <div className="flex items-center gap-2">
          <select
            id="voice-en-select"
            value={enPref}
            onChange={(e) => {
              setVoicePreference('en-IN', e.target.value);
              setEnPref(e.target.value);
            }}
            className="min-w-0 flex-1 rounded-xl border border-[#c6e0cf] bg-[#f6fbf7] px-3 py-2 text-xs font-bold text-[#17302b]"
          >
            <option value="">Auto ({getBestVoiceLabel('en-IN')})</option>
            {enVoices.map((item) => (
              <option key={item.voice.voiceURI} value={item.voice.voiceURI}>
                {item.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() =>
              speakText('Hello children! Welcome to Digital Mana Badi.', 'en-IN', onToast, {
                sourceId: 'profile-voice-test-en',
                toggle: false,
              })
            }
            className="shrink-0 rounded-xl border border-[#b9d7f5] bg-[#eaf3ff] px-3 py-2 text-xs font-extrabold text-[#174c85] hover:bg-[#dcecff] cursor-pointer"
          >
            Test
          </button>
        </div>
      </div>

      {/* Missing Telugu Voice Tip */}
      {missingTelugu && (
        <div className="rounded-2xl border border-[#f0c766] bg-[#fff8dc] px-3.5 py-2.5 space-y-2">
          <p className="text-xs font-bold leading-relaxed text-[#6b4700]">
            తెలుగు వాయిస్ కోసం: Settings → Text-to-speech → Google → Install voice data → తెలుగు ఇన్‌స్టాల్ చేయండి.
          </p>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center rounded-full bg-[#ffc83d] px-3 py-1 text-[11px] font-extrabold text-[#4a3000] hover:bg-[#f5bc2a] cursor-pointer"
          >
            సెటప్ గైడ్ చూడండి →
          </button>
        </div>
      )}

      <TeluguVoiceGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onResolved={() => {
          refreshVoices();
          onToast?.('🎉 తెలుగు వాయిస్ సిద్ధంగా ఉంది!');
        }}
        onToast={onToast}
      />
    </section>
  );
};
