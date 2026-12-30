import React from 'react';
import {BRAND} from '../lib/brand';

export interface SuriCheerStickerProps {
  message: string;
  tone?: 'cheer' | 'hint' | 'celebrate';
  compact?: boolean;
  className?: string;
}

const TONE_STYLES: Record<NonNullable<SuriCheerStickerProps['tone']>, string> = {
  cheer: 'border-[#f0c64d] bg-[#fff9e6] text-[#5c3e00]',
  hint: 'border-[#9ec8eb] bg-[#edf6ff] text-[#184f80]',
  celebrate: 'border-[#8fd4a8] bg-[#eefaf2] text-[#145a32]',
};

export const SuriCheerSticker: React.FC<SuriCheerStickerProps> = ({
  message,
  tone = 'cheer',
  compact = false,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img
        src={BRAND.suriSubbuImg}
        alt="సూరి & సుబ్బు"
        className={`shrink-0 rounded-full object-cover bg-[#fff5d9] shadow-xs ${
          compact
            ? 'h-8 w-8 border border-[#d9aa45]'
            : 'h-11 w-11 border-2 border-[#d9aa45]'
        }`}
      />
      <p
        className={`min-w-0 rounded-2xl rounded-bl-md leading-snug shadow-[0_2px_0_rgba(0,0,0,0.05)] ${
          compact
            ? 'border px-2.5 py-1.5 text-[11px] sm:text-xs font-bold'
            : 'border-2 px-3 py-2 text-xs sm:text-sm font-extrabold'
        } ${TONE_STYLES[tone]}`}
      >
        {message}
      </p>
    </div>
  );
};
