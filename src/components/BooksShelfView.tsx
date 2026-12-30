import {ArrowLeft, BookOpen, Flame, PencilLine, Search, X} from 'lucide-react';
import React, {useMemo, useRef, useState} from 'react';
import {ENGLISH_LESSONS} from '../data/english';
import {MATHS_LESSONS} from '../data/maths';
import {TELUGU_LESSONS} from '../data/telugu';
import {getTextbookLesson, getTextbookStepCount} from '../data/textbookIndex';
import {BRAND} from '../lib/brand';
import {getLessonCoverUrl} from '../lib/lessonCovers';
import {SUBJECT_COVERS} from '../lib/subjectCovers';
import type {SubjectId, UnitLesson} from '../types/curriculum';

export interface LastLessonInfo {
  lesson: UnitLesson;
  mode: 'tb' | 'wb';
}

interface BooksShelfViewProps {
  completedMap: Record<string, boolean>;
  totalStars: number;
  streakDays?: number;
  lastLesson?: LastLessonInfo | null;
  onBackHome: () => void;
  onOpenSubject: (subject: SubjectId) => void;
  onOpenLesson: (lesson: UnitLesson, mode: 'tb' | 'wb') => void;
  onOpenStars: () => void;
}

interface SubjectCardMeta {
  id: SubjectId;
  title: string;
  titleEn: string;
  subtitle: string;
  emoji: string;
  badgeClass: string;
  borderClass: string;
  shadowClass: string;
  stripClass: string;
  buttonClass: string;
  lessons: UnitLesson[];
}

const SUBJECTS: SubjectCardMeta[] = [
  {
    id: 'telugu',
    title: 'తెలుగు లోగిలి – 1',
    titleEn: 'Telugu',
    subtitle: 'పాఠాలు 9–18 · సెమిస్టర్ 2',
    emoji: '📖',
    badgeClass: 'bg-[#fff0db] text-[#8a4b0f] border-[#efc58c]',
    borderClass: 'border-[#e7be82] hover:border-[#d49644]',
    shadowClass: 'shadow-[0_6px_0_#e5c89f,0_10px_24px_rgba(138,75,15,0.12)]',
    stripClass: 'from-[#fff4df] to-[#ffe1b5]',
    buttonClass: 'bg-[#1b7a45] text-white shadow-[0_4px_0_#11522e]',
    lessons: TELUGU_LESSONS,
  },
  {
    id: 'english',
    title: 'English – Blossoms',
    titleEn: 'English',
    subtitle: 'Units 3.1–6.2 · Semester 2',
    emoji: '🔤',
    badgeClass: 'bg-[#e7f2fc] text-[#1f5c99] border-[#b9d7f5]',
    borderClass: 'border-[#9ec4ea] hover:border-[#2466a8]',
    shadowClass: 'shadow-[0_6px_0_#b6d2ee,0_10px_24px_rgba(36,102,168,0.12)]',
    stripClass: 'from-[#edf5ff] to-[#d2e6fc]',
    buttonClass: 'bg-[#2466a8] text-white shadow-[0_4px_0_#164473]',
    lessons: ENGLISH_LESSONS,
  },
  {
    id: 'maths',
    title: 'Maths Magic (గణితం)',
    titleEn: 'Maths',
    subtitle: 'Units 4–9 · తెలుగు & English',
    emoji: '🔢',
    badgeClass: 'bg-[#fdebf1] text-[#b42c5c] border-[#f2c6d5]',
    borderClass: 'border-[#e9a8bf] hover:border-[#d43f73]',
    shadowClass: 'shadow-[0_6px_0_#e6b6c7,0_10px_24px_rgba(212,63,115,0.12)]',
    stripClass: 'from-[#fff0f6] to-[#fbd7e6]',
    buttonClass: 'bg-[#d43f73] text-white shadow-[0_4px_0_#96214a]',
    lessons: MATHS_LESSONS,
  },
];

function getSubjectProgress(lessons: UnitLesson[], completedMap: Record<string, boolean>) {
  let tbDone = 0;
  let tbTotal = 0;
  let wbDone = 0;
  let wbTotal = 0;

  for (const lesson of lessons) {
    const tb = getTextbookLesson(lesson.id);
    if (tb) {
      tbTotal += getTextbookStepCount(lesson.id);
      tbDone += tb.steps.filter(
        (s) => s.card.type !== 'continued' && completedMap[`tb:${lesson.id}:${s.id}`],
      ).length;
    }
    wbTotal += lesson.steps.length;
    wbDone += lesson.steps.filter((s) => completedMap[`${lesson.id}:${s.id}`]).length;
  }

  return {tbDone, tbTotal, wbDone, wbTotal};
}

export const BooksShelfView: React.FC<BooksShelfViewProps> = ({
  completedMap,
  totalStars,
  streakDays = 0,
  lastLesson,
  onBackHome,
  onOpenSubject,
  onOpenLesson,
  onOpenStars,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allLessons = useMemo(
    () =>
      SUBJECTS.flatMap((s) =>
        s.lessons.map((lesson) => ({
          lesson,
          subjectMeta: s,
        })),
      ),
    [],
  );

  const trimmedQuery = query.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!trimmedQuery) return [];
    return allLessons.filter(({lesson, subjectMeta}) => {
      const tb = getTextbookLesson(lesson.id);
      const haystack = [
        lesson.title,
        lesson.subtitle,
        lesson.number,
        lesson.month,
        lesson.focusBadge,
        tb?.subtitle ?? '',
        subjectMeta.title,
        subjectMeta.titleEn,
        subjectMeta.id,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [allLessons, trimmedQuery]);

  const toggleSearch = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => inputRef.current?.focus(), 60);
      } else {
        setQuery('');
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#f6fbf7] text-[#17302b] flex flex-col">
      {/* Locked 52px sticky top ribbon */}
      <header className="sticky top-0 z-30 w-full border-b border-[#cfe5d7] bg-white/95 backdrop-blur-sm shadow-[0_2px_10px_rgba(27,122,69,0.08)]">
        <div className="mx-auto flex h-[52px] max-w-[900px] items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-[#c6e0cf] bg-[#f4fbf6] px-3 text-xs font-extrabold text-[#1b7a45] hover:bg-[#e6f4ea] active:scale-95 transition cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>హోమ్</span>
          </button>

          <h1 className="min-w-0 truncate text-center text-sm sm:text-base font-extrabold text-[#17302b]">
            📚 పాఠ్య పుస్తకాలు
          </h1>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenStars}
              aria-label={`మొత్తం నక్షత్రాలు ${totalStars}`}
              className="inline-flex h-9 items-center gap-1 rounded-full border-2 border-[#f0c64d] bg-[#fff5d6] px-2.5 text-xs font-extrabold text-[#5c3e00] tabular-nums cursor-pointer"
            >
              <span>⭐</span>
              <span>{totalStars}</span>
            </button>

            <button
              type="button"
              onClick={toggleSearch}
              aria-label={searchOpen ? 'సెర్చ్ మూసివేయి' : 'పాఠం వెతకండి'}
              aria-pressed={searchOpen}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer ${
                searchOpen
                  ? 'border-[#1b7a45] bg-[#1b7a45] text-white'
                  : 'border-[#c6e0cf] bg-[#f4fbf6] text-[#1b7a45] hover:bg-[#e6f4ea]'
              }`}
            >
              {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Live Search Drawer */}
        {searchOpen && (
          <div className="border-t border-[#e1efe6] bg-[#f6fbf7] px-3 py-2.5">
            <div className="mx-auto flex max-w-[900px] items-center gap-2 rounded-2xl border-2 border-[#b9dfc6] bg-white px-3 py-2 shadow-xs">
              <Search className="h-4 w-4 shrink-0 text-[#4f6a5c]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="పాఠం పేరు, సంఖ్య, నెల లేదా సబ్జెక్ట్ వెతకండి…"
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#17302b] placeholder:text-[#6f877b] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="వెతుకులాట క్లియర్ చేయండి"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#edf5f0] text-[#4f6a5c] hover:bg-[#dcebe1] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[900px] flex-1 px-3 pt-4 pb-28 space-y-4">
        {/* Live Search Results */}
        {searchOpen && trimmedQuery ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-extrabold text-[#17302b]">
                వెతుకులాట ఫలితాలు ({matches.length})
              </h2>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-extrabold text-[#1b7a45] hover:underline cursor-pointer"
              >
                క్లియర్
              </button>
            </div>

            {matches.length === 0 ? (
              <div className="rounded-[26px] border-2 border-dashed border-[#c6e0cf] bg-white p-8 text-center">
                <p className="text-3xl mb-2">🔍</p>
                <p className="text-sm font-extrabold text-[#17302b]">
                  “{query}” కోసం పాఠాలు దొరకలేదు.
                </p>
                <p className="mt-1 text-xs font-medium text-[#526c5f]">
                  తెలుగు, English, Maths, పాఠం సంఖ్య లేదా నెల పేరుతో మళ్ళీ ప్రయత్నించండి.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matches.map(({lesson, subjectMeta}) => {
                  const hasTb = !!getTextbookLesson(lesson.id);
                  const coverUrl = getLessonCoverUrl(lesson.id, lesson.subject);
                  return (
                    <div
                      key={lesson.id}
                      className="flex flex-col gap-3 rounded-[24px] border-2 border-[#cbe4d4] bg-white p-3.5 shadow-[0_4px_0_#d5e9dc]"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenLesson(lesson, hasTb ? 'tb' : 'wb')}
                        className="flex items-center gap-3 text-left cursor-pointer"
                      >
                        <img
                          src={coverUrl}
                          alt={lesson.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 shrink-0 rounded-2xl border border-[#d6e8dc] bg-white object-contain p-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#4f6a5c]">
                            <span
                              className={`rounded-full border px-2 py-0.5 ${subjectMeta.badgeClass}`}
                            >
                              {subjectMeta.titleEn}
                            </span>
                            <span className="truncate">
                              {lesson.number} · {lesson.month}
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-extrabold text-[#17302b] truncate">
                            {lesson.title}
                          </h3>
                          <p className="text-[11px] font-medium text-[#526c5f] truncate">
                            {lesson.subtitle}
                          </p>
                        </div>
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        {hasTb && (
                          <button
                            type="button"
                            onClick={() => onOpenLesson(lesson, 'tb')}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[#2466a8] px-3 text-xs font-extrabold text-white shadow-[0_3px_0_#164473] hover:bg-[#1e5a96] active:translate-y-0.5 active:shadow-none transition cursor-pointer"
                          >
                            <BookOpen className="h-3.5 w-3.5 shrink-0" />
                            <span>చదవండి</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson, 'wb')}
                          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-[#1b7a45] px-3 text-xs font-extrabold text-white shadow-[0_3px_0_#11522e] hover:bg-[#156337] active:translate-y-0.5 active:shadow-none transition cursor-pointer ${
                            hasTb ? '' : 'col-span-2'
                          }`}
                        >
                          <PencilLine className="h-3.5 w-3.5 shrink-0" />
                          <span>ఆడండి ⭐</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Joyful Suri & Subbu Greeting Hero */}
            <section className="relative overflow-hidden rounded-[28px] border-2 border-[#f0cf7b] bg-gradient-to-r from-[#fff8e1] via-[#fffdf5] to-[#e9f8ee] p-4 sm:p-5 shadow-[0_5px_0_#ebd9a0,0_8px_20px_rgba(27,122,69,0.08)]">
              <div className="flex items-center gap-3.5 sm:gap-5">
                <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-full border-[3px] border-[#e2b441] bg-[#fff5d9] shadow-md">
                  <img
                    src={BRAND.suriSubbuImg}
                    alt="సూరి & సుబ్బు"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs sm:text-sm font-extrabold text-[#b46d00]">
                    హలో పిల్లలూ! 👋
                  </p>
                  <h2 className="text-xl sm:text-2xl font-extrabold leading-tight text-[#17302b]">
                    ఏ పుస్తకం చదువుదాం?
                  </h2>
                  <p className="text-xs font-bold text-[#456354]">
                    1వ తరగతి · సెమిస్టర్ 2 · AP SCERT
                  </p>
                  {streakDays > 0 && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#f2c179] bg-[#fff1d6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#9c4c00]">
                      <Flame className="h-3.5 w-3.5 fill-[#f59e0b] text-[#d97706]" />
                      <span>{streakDays} రోజుల స్ట్రీక్!</span>
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Optional 1-Tap Continue Learning Card */}
            {lastLesson && (
              <section className="rounded-[24px] border-2 border-[#a7d6b8] bg-gradient-to-r from-[#eefaf2] to-white p-3.5 shadow-[0_4px_0_#cce6d6]">
                <div className="flex items-center gap-3">
                  <img
                    src={getLessonCoverUrl(lastLesson.lesson.id, lastLesson.lesson.subject)}
                    alt={lastLesson.lesson.title}
                    referrerPolicy="no-referrer"
                    className="h-14 w-16 shrink-0 rounded-2xl border border-[#cce5d5] bg-white object-contain p-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-extrabold text-[#1b7a45]">
                      మళ్ళీ చదువుదాం
                    </p>
                    <h3 className="truncate text-sm sm:text-base font-extrabold text-[#17302b]">
                      {lastLesson.lesson.title}
                    </h3>
                    <p className="truncate text-[11px] font-semibold text-[#526c5f]">
                      {lastLesson.lesson.number} ·{' '}
                      {lastLesson.mode === 'tb' ? 'Text Book' : 'Work Book'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lastLesson.lesson, lastLesson.mode)}
                    className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl px-4 text-xs sm:text-sm font-extrabold text-white active:translate-y-0.5 active:shadow-none transition cursor-pointer whitespace-nowrap ${
                      lastLesson.mode === 'tb'
                        ? 'bg-[#2466a8] shadow-[0_3px_0_#164473] hover:bg-[#1e5a96]'
                        : 'bg-[#1b7a45] shadow-[0_3px_0_#11522e] hover:bg-[#156337]'
                    }`}
                  >
                    {lastLesson.mode === 'tb' ? (
                      <>
                        <BookOpen className="h-4 w-4 shrink-0" />
                        <span>చదవండి</span>
                      </>
                    ) : (
                      <>
                        <PencilLine className="h-4 w-4 shrink-0" />
                        <span>ఆడండి ⭐</span>
                      </>
                    )}
                  </button>
                </div>
              </section>
            )}

            {/* 3 Vibrant 3D Storybook Subject Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SUBJECTS.map((sub, idx) => {
                const {tbDone, tbTotal, wbDone, wbTotal} = getSubjectProgress(
                  sub.lessons,
                  completedMap,
                );
                const tbPct = tbTotal > 0 ? Math.round((tbDone / tbTotal) * 100) : 0;
                const wbPct = wbTotal > 0 ? Math.round((wbDone / wbTotal) * 100) : 0;
                const isThird = idx === 2;

                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onOpenSubject(sub.id)}
                    className={`group overflow-hidden rounded-[28px] border-2 bg-white text-left hover:-translate-y-1 active:translate-y-0.5 transition flex flex-col cursor-pointer ${sub.borderClass} ${sub.shadowClass} ${
                      isThird
                        ? 'sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-[380px] lg:col-span-1 lg:max-w-none'
                        : ''
                    }`}
                  >
                    {/* Tall Storybook Cover Illustration */}
                    <div
                      className={`relative h-52 w-full bg-gradient-to-b ${sub.stripClass} p-2.5 flex items-center justify-center border-b-2 border-[#eef4f0]`}
                    >
                      <img
                        src={SUBJECT_COVERS[sub.id]}
                        alt={sub.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded-2xl object-cover shadow-sm transition duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full border border-white bg-white/95 px-3 py-1 text-xs font-extrabold text-[#17302b] shadow-sm">
                        <span>{sub.emoji}</span>
                        <span>{sub.lessons.length} పాఠాలు</span>
                      </span>
                    </div>

                    {/* Title & Separate TB/WB Progress Bars */}
                    <div className="flex flex-1 flex-col justify-between p-4 space-y-3.5">
                      <div>
                        <h2 className="text-lg font-extrabold leading-snug text-[#17302b]">
                          {sub.title}
                        </h2>
                        <p className="mt-0.5 text-xs font-semibold text-[#526c5f]">
                          {sub.subtitle}
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {/* Text Book Progress */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-extrabold text-[#1f5c99]">
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>Text Book</span>
                            </span>
                            <span className="tabular-nums">
                              {tbDone}/{tbTotal} ({tbPct}%)
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e3effa]">
                            <div
                              className="h-full rounded-full bg-[#2466a8] transition-all"
                              style={{width: `${tbPct}%`}}
                            />
                          </div>
                        </div>

                        {/* Work Book Progress */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-extrabold text-[#1b7a45]">
                            <span className="inline-flex items-center gap-1">
                              <PencilLine className="h-3.5 w-3.5" />
                              <span>Work Book</span>
                            </span>
                            <span className="tabular-nums">
                              {wbDone}/{wbTotal} ({wbPct}%)
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e4f3e9]">
                            <div
                              className="h-full rounded-full bg-[#1b7a45] transition-all"
                              style={{width: `${wbPct}%`}}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        className={`mt-1 inline-flex min-h-[48px] w-full items-center justify-center rounded-2xl px-4 text-sm font-extrabold transition group-hover:brightness-105 ${sub.buttonClass}`}
                      >
                        పుస్తకం తెరవండి →
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>
          </>
        )}
      </main>
    </div>
  );
};
