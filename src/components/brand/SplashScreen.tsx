import React from 'react';
import {useDailyPerson, PersonalityPortrait} from '../../features/personality/PersonalityFeature';
import {BRAND} from '../../lib/brand';

interface SplashScreenProps {
  onDismiss: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({onDismiss}) => {
  const {person} = useDailyPerson();
  return (
    <div
      onClick={onDismiss}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onDismiss();
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-gradient-to-b from-white via-[#eef8f1] to-[#d6eddd] px-6 py-6 text-center cursor-pointer select-none transition-opacity duration-500"
    >
      <div className="mx-auto flex w-full max-w-[920px] flex-col items-center justify-center gap-4 lg:grid lg:grid-cols-2 lg:items-center lg:gap-10 lg:text-left">
        {/* Left column on desktop / Top on mobile: Daily Inspiring Personality */}
        <div className="flex flex-col items-center justify-center">
          <div className="mb-3 flex items-center gap-2.5 rounded-full border border-[#b9dbc4] bg-white/90 px-4 py-1.5 shadow-sm lg:hidden">
            <img
              src={BRAND.logoImg}
              alt="Digital Mana Badi"
              className="h-8 w-8 rounded-lg object-contain"
            />
            <span className="text-sm font-bold text-[#1b7a45]">{BRAND.schoolName}</span>
          </div>

          <div className="relative my-1 max-w-[280px] sm:max-w-[330px] lg:max-w-[380px]">
            <PersonalityPortrait
              filename={person.filename}
              name={person.nameEn}
              className="mx-auto max-h-[290px] sm:max-h-[340px] lg:max-h-[420px] w-auto object-contain drop-shadow-md rounded-3xl bg-white/75 p-2.5 border border-[#cfe5d7]"
            />
          </div>

          <div className="mt-2 max-w-[340px] text-center">
            <p className="text-xs font-bold text-[#1b7a45]">🌟 నేటి మహనీయులు</p>
            <p className="text-xl font-extrabold text-[#17302b]">{person.nameTe}</p>
            <p className="text-xs font-semibold text-[#4a6658]">{person.nameEn}</p>
            <p className="mt-1 text-sm font-medium text-[#2d5a43]">{person.lessonTe}</p>
          </div>
        </div>

        {/* Right column on desktop / Bottom on mobile: Brand, Mascots, CTA */}
        <div className="flex flex-col items-center justify-center lg:items-start">
          <div className="mb-5 hidden items-center gap-2.5 rounded-full border border-[#b9dbc4] bg-white/90 px-4 py-1.5 shadow-sm lg:inline-flex">
            <img
              src={BRAND.logoImg}
              alt="Digital Mana Badi"
              className="h-9 w-9 rounded-lg object-contain"
            />
            <span className="text-sm font-bold text-[#1b7a45]">{BRAND.schoolName}</span>
          </div>

          <div className="mt-1 flex w-full max-w-[420px] items-center justify-center gap-2 sm:gap-3 lg:justify-start">
            <img
              src={BRAND.suriImg}
              alt="సూరి"
              className="h-16 w-[20%] max-w-[80px] object-contain mix-blend-multiply lg:h-20"
            />
            <h1 className="min-w-0 flex-1 text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1b7a45] text-center lg:text-left">
              {BRAND.appNameEn}
            </h1>
            <img
              src={BRAND.subbuImg}
              alt="సుబ్బు"
              className="h-16 w-[20%] max-w-[80px] object-contain mix-blend-multiply lg:h-20"
            />
          </div>

          <p className="mt-1 text-sm sm:text-base font-semibold text-[#2d5a43]">
            1st Class · Learn • Play • Grow
          </p>
          <p className="mt-1.5 text-lg font-bold text-[#17302b]">{BRAND.tagline}</p>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDismiss();
            }}
            className="mt-5 rounded-2xl bg-[#1b7a45] px-8 py-3 text-base font-bold text-white shadow-[0_4px_0_#135832] active:translate-y-0.5 active:shadow-none transition cursor-pointer"
          >
            ప్రారంభించండి →
          </button>

          <div className="mt-4 space-y-0.5 text-center lg:text-left">
            <p className="text-xs font-bold text-[#1b7a45]">
              A work by Godavari Creative Space
            </p>
            <p className="text-[10px] sm:text-[11px] font-medium leading-[1.35] text-[#3b6a4f]">
              Created solely for student learning support,
              <br />
              no ownership claimed over AP SCERT content.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
