import {ChevronLeft, ChevronRight, PencilLine} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {playChime, stopSpeech} from '../../lib/audio';
import type {TextbookLesson} from '../../types/textbook';
import {SuriCheerSticker} from '../SuriCheerSticker';
import {LetterGridCard, PictureWordsCard, WordBankCard, WriteCreateCard} from './TbPracticeCards';
import {ListenStoryCard, ReadCircleCard, RhymeCard} from './TbReadingCards';
import {ContinuedCard, DomainMapCard, TbCheckCard} from './TbReviewCards';

interface TextbookPlayerProps {
  lesson: TextbookLesson;
  completedMap: Record<string, boolean>;
  onMarkStepDone: (stepKey: string) => void;
  onSwitchToWorkbook: () => void;
  onToast: (msg: string) => void;
}

export const TextbookPlayer: React.FC<TextbookPlayerProps> = ({
  lesson,
  completedMap,
  onMarkStepDone,
  onSwitchToWorkbook,
  onToast,
}) => {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    stopSpeech();
  }, [stepIdx, lesson.id]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const step = lesson.steps[stepIdx] ?? lesson.steps[0];
  const stepKey = `tb:${lesson.id}:${step.id}`;
  const isDone = !!completedMap[stepKey];

  const completableSteps = lesson.steps.filter((s) => s.card.type !== 'continued');
  const allTbDone =
    completableSteps.length > 0 &&
    completableSteps.every((s) => !!completedMap[`tb:${lesson.id}:${s.id}`]);

  const completeCurrent = () => {
    const firstTime = !completedMap[stepKey];
    onMarkStepDone(stepKey);
    if (firstTime) {
      playChime('star');
    } else {
      playChime('tap');
    }
    onToast(lesson.lang === 'te-IN' ? 'శభాష్! ⭐ నక్షత్రం గెలిచావు!' : 'Great job! ⭐ Star earned!');
  };

  const goPrev = () => {
    if (stepIdx > 0) {
      setStepIdx((i) => i - 1);
      window.scrollTo({top: 0, behavior: 'smooth'});
      playChime('tap');
    }
  };

  const goNext = () => {
    if (stepIdx < lesson.steps.length - 1) {
      setStepIdx((i) => i + 1);
      window.scrollTo({top: 0, behavior: 'smooth'});
      playChime('tap');
    } else {
      onSwitchToWorkbook();
    }
  };

  const renderCard = () => {
    const c = step.card;
    switch (c.type) {
      case 'rhyme':
        return (
          <RhymeCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'listen-story':
        return (
          <ListenStoryCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'read-circle':
        return (
          <ReadCircleCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'letter-grid':
        return (
          <LetterGridCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'picture-words':
        return (
          <PictureWordsCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'word-bank':
        return (
          <WordBankCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'write-create':
        return (
          <WriteCreateCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'tb-check':
        return (
          <TbCheckCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'domain-map':
        return (
          <DomainMapCard card={c} isDone={isDone} onComplete={completeCurrent} onToast={onToast} />
        );
      case 'continued':
        return <ContinuedCard card={c} onGoWorkbook={onSwitchToWorkbook} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Horizontal TB Section Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {lesson.steps.map((s, i) => {
          const active = i === stepIdx;
          const done = !!completedMap[`tb:${lesson.id}:${s.id}`];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setStepIdx(i);
                playChime('tap');
              }}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#2466a8] text-white shadow-sm'
                  : done
                    ? 'border-2 border-[#7ac796] bg-[#e6f4ea] text-[#1b7a45]'
                    : 'border border-[#c7dbed] bg-white text-[#234563] hover:bg-[#edf4fc]'
              }`}
            >
              <span>{done ? '⭐' : s.emoji}</span>
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Joyful Completion Banner when all Text Book steps are finished */}
      {allTbDone && (
        <div className="rounded-[24px] border-2 border-[#8fd4a8] bg-gradient-to-r from-[#eefaf2] via-white to-[#fff9e6] p-3.5 shadow-[0_4px_0_#cce6d6]">
          <SuriCheerSticker
            tone="celebrate"
            message={
              lesson.lang === 'te-IN'
                ? 'శభాష్! 🎉 ఈ పాఠ్యపుస్తక పాఠం మొత్తం పూర్తి చేసావు! ఇప్పుడు వర్క్‌బుక్ ఆటలు ఆడి మరిన్ని నక్షత్రాలు గెలుచుకో!'
                : 'Hurray! 🎉 You finished all Text Book pages! Play Work Book games to earn more stars!'
            }
          />
        </div>
      )}

      {/* Storybook Card Frame */}
      <section className="rounded-[24px] border-2 border-[#c7dbed] bg-white p-4 sm:p-5 shadow-[0_3px_14px_rgba(36,102,168,0.08)]">
        {renderCard()}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#e4edf5] pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={stepIdx === 0}
              className={`inline-flex min-h-[46px] items-center justify-center gap-1 rounded-2xl px-4 text-sm font-extrabold text-white transition whitespace-nowrap ${
                stepIdx === 0
                  ? 'bg-[#9bb3cb] opacity-55 cursor-not-allowed'
                  : 'bg-[#2466a8] shadow-[0_3px_0_#164473] hover:bg-[#1e5a96] active:translate-y-0.5 active:shadow-none cursor-pointer'
              }`}
            >
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <span>{lesson.lang === 'te-IN' ? 'వెనక్కి' : 'Back'}</span>
            </button>
            <span className="text-xs font-extrabold text-[#4f6a5c] tabular-nums">
              {stepIdx + 1} / {lesson.steps.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {stepIdx < lesson.steps.length - 1 && (
              <button
                type="button"
                onClick={onSwitchToWorkbook}
                className="inline-flex min-h-[46px] items-center gap-1 rounded-2xl border border-[#b9dfc6] bg-[#e6f4ea] px-3 text-xs font-extrabold text-[#1b7a45] hover:bg-[#d5efe0] cursor-pointer whitespace-nowrap"
              >
                <PencilLine className="h-3.5 w-3.5 shrink-0" />
                <span>వర్క్‌బుక్</span>
              </button>
            )}
            <button
              type="button"
              onClick={goNext}
              className="inline-flex min-h-[46px] items-center justify-center gap-1 rounded-2xl bg-[#1b7a45] px-5 text-sm font-extrabold text-white shadow-[0_3px_0_#11522e] hover:bg-[#156337] active:translate-y-0.5 active:shadow-none transition cursor-pointer whitespace-nowrap"
            >
              <span>
                {stepIdx < lesson.steps.length - 1
                  ? lesson.lang === 'te-IN'
                    ? 'తర్వాతి పుట'
                    : 'Next'
                  : 'వర్క్‌బుక్ ఆడదాం'}
              </span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
