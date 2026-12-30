import {ArrowLeft, BookOpen, PencilLine, X} from 'lucide-react';
import React, {useEffect, useMemo, useState} from 'react';
import {SpeakButton} from '../components/SpeakButton';
import {SuriCheerSticker} from '../components/SuriCheerSticker';
import {getTextbookLesson, getTextbookStepCount} from '../data/textbookIndex';
import {getLessonCoverUrl} from '../lib/lessonCovers';
import {SUBJECT_COVERS} from '../lib/subjectCovers';
import type {SelfCheckLevel, SubjectId, UnitLesson} from '../types/curriculum';

type SemesterId = 'sem1' | 'sem2';

interface SubjectHubViewProps {
  subject: SubjectId;
  lessons: UnitLesson[];
  completedMap: Record<string, boolean>;
  levels: Record<string, SelfCheckLevel>;
  totalStars: number;
  onBackToShelf: () => void;
  onOpenStars: () => void;
  onSelectLesson: (lesson: UnitLesson, mode: 'tb' | 'wb') => void;
  onOpenFrontMatter?: (sectionId: string) => void;
  onOpenMisconceptions: (subject: SubjectId) => void;
}

const META: Record<
  SubjectId,
  {
    shortTitle: string;
    title: string;
    subtitle: string;
    speakIntro: string;
    speakLang: 'te-IN' | 'en-IN';
    emoji: string;
    accent: string;
    cardStrip: string;
    posterCount: number;
    cheerTip: string;
    sem1Short: string;
    sem2Short: string;
    tbBtnLabel: string;
    wbBtnLabel: string;
    frontMatter: {id: string; emoji: string; label: string}[];
  }
> = {
  telugu: {
    shortTitle: 'తెలుగు',
    title: 'తెలుగు లోగిలి – 1',
    subtitle: 'పాఠాలు 9–18 · TB & WB సమీకృతం',
    speakIntro: 'తెలుగు లోగిలి ఒకటవ తరగతి. నచ్చిన పాఠంలో Text Book చదివి, Work Book ఆటలతో సాధన చేయండి.',
    speakLang: 'te-IN',
    emoji: '📖',
    accent: 'from-[#1b7a45] to-[#269658]',
    cardStrip: 'from-[#fff4e4] to-[#ffe6c4]',
    posterCount: 3,
    cheerTip: 'నీలం "చదవండి" తో విని, ఆకుపచ్చ "ఆడండి ⭐" తో నక్షత్రాలు గెలవండి!',
    sem1Short: 'సెం 1',
    sem2Short: 'సెం 2',
    tbBtnLabel: 'చదవండి',
    wbBtnLabel: 'ఆడండి ⭐',
    frontMatter: [
      {id: 'cover', emoji: '📘', label: 'ముఖచిత్రం'},
      {id: 'index', emoji: '🗂️', label: 'విషయసూచిక'},
      {id: 'telugu-talli', emoji: '🪔', label: 'మా తెలుగు తల్లి'},
      {id: 'songs', emoji: '🇮🇳', label: 'గీతాలు, ప్రతిజ్ఞ'},
      {id: 'padyalu', emoji: '🎶', label: 'పద్యరత్నాలు'},
      {id: 'sookthulu', emoji: '🌟', label: 'సూక్తులు & అంకెలు'},
      {id: 'gunintalu', emoji: '🔤', label: 'గుణింతాల పట్టిక'},
      {id: 'mindmap-te', emoji: '🧠', label: 'భావనాపటం'},
    ],
  },
  english: {
    shortTitle: 'English',
    title: 'English – Blossoms – 1',
    subtitle: 'Units 3–6 · Pages 67–134',
    speakIntro: 'English Blossoms Class 1. Read the Text Book and practice fun activities in the Work Book.',
    speakLang: 'en-IN',
    emoji: '🔤',
    accent: 'from-[#2466a8] to-[#3480cb]',
    cardStrip: 'from-[#edf4ff] to-[#dbe9fc]',
    posterCount: 2,
    cheerTip: 'Tap Read to listen aloud, then Play ⭐ to win stars!',
    sem1Short: 'Sem 1',
    sem2Short: 'Sem 2',
    tbBtnLabel: 'Read',
    wbBtnLabel: 'Play ⭐',
    frontMatter: [
      {id: 'en-index', emoji: '📑', label: 'Contents'},
      {id: 'en-nipun', emoji: '🎯', label: 'NIPUN & NEP'},
      {id: 'en-mindmap', emoji: '🧠', label: 'Mind Map'},
    ],
  },
  maths: {
    shortTitle: 'గణితం / Maths',
    title: 'గణితంతో గమ్మత్తు / Maths Magic – 1',
    subtitle: 'యూనిట్లు 4–9 / Units 4–9 · తెలుగు & English',
    speakIntro: 'గణితంతో గమ్మత్తు. తెలుగు మరియు ఇంగ్లీష్ రెండింటిలోనూ నేర్చుకోండి. / Maths Magic Class 1. Learn in both Telugu and English.',
    speakLang: 'te-IN',
    emoji: '🔢',
    accent: 'from-[#d43f73] to-[#e45c8a]',
    cardStrip: 'from-[#fff0f6] to-[#fce1ec]',
    posterCount: 3,
    cheerTip: 'నీలం "చదవండి / Read" తో విని, ఆకుపచ్చ "ఆడండి / Play ⭐" తో నక్షత్రాలు గెలవండి!',
    sem1Short: 'సెం 1 / Sem 1',
    sem2Short: 'సెం 2 / Sem 2',
    tbBtnLabel: 'చదవండి / Read',
    wbBtnLabel: 'ఆడండి / Play ⭐',
    frontMatter: [
      {id: 'ma-index', emoji: '📑', label: 'విషయసూచిక / Contents'},
      {id: 'ma-nipun', emoji: '🎯', label: 'నిపుణ్ & NEP / NIPUN & NEP'},
      {id: 'ma-mindmap', emoji: '🧠', label: 'మైండ్ మ్యాప్ / Mind Map'},
    ],
  },
};

const LEVEL_EMOJI: Record<SelfCheckLevel, string> = {
  stream: '🌊',
  mountain: '⛰️',
  sky: '☁️',
};

const SEM1_MONTHS = new Set([
  'jun',
  'june',
  'jul',
  'july',
  'aug',
  'august',
  'sep',
  'sept',
  'september',
  'oct',
  'october',
  'జూన్',
  'జూలై',
  'ఆగస్టు',
  'ఆగష్టు',
  'సెప్టెంబర్',
  'అక్టోబర్',
]);

function getLessonSemester(lesson: UnitLesson): SemesterId {
  const m = lesson.month.trim().toLowerCase();
  if (SEM1_MONTHS.has(m)) return 'sem1';
  return 'sem2';
}

export const SubjectHubView: React.FC<SubjectHubViewProps> = ({
  subject,
  lessons,
  completedMap,
  levels,
  totalStars,
  onBackToShelf,
  onOpenStars,
  onSelectLesson,
  onOpenFrontMatter,
  onOpenMisconceptions,
}) => {
  const m = META[subject];
  const sem1Lessons = useMemo(
    () => lessons.filter((l) => getLessonSemester(l) === 'sem1'),
    [lessons],
  );
  const sem2Lessons = useMemo(
    () => lessons.filter((l) => getLessonSemester(l) === 'sem2'),
    [lessons],
  );

  const [semester, setSemester] = useState<SemesterId>(sem2Lessons.length > 0 ? 'sem2' : 'sem1');
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setSemester(sem2Lessons.length > 0 ? 'sem2' : 'sem1');
    setSheetOpen(false);
  }, [subject, sem2Lessons.length]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  const activeLessons = semester === 'sem1' ? sem1Lessons : sem2Lessons;

  const tbTotals = useMemo(() => {
    let done = 0;
    let total = 0;
    for (const l of lessons) {
      const tb = getTextbookLesson(l.id);
      if (tb) {
        total += getTextbookStepCount(l.id);
        done += tb.steps.filter(
          (s) => s.card.type !== 'continued' && completedMap[`tb:${l.id}:${s.id}`],
        ).length;
      }
    }
    return {done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0};
  }, [lessons, completedMap]);

  const wbTotals = useMemo(() => {
    const total = lessons.reduce((acc, l) => acc + l.steps.length, 0);
    const done = lessons.reduce(
      (acc, l) => acc + l.steps.filter((s) => completedMap[`${l.id}:${s.id}`]).length,
      0,
    );
    return {done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0};
  }, [lessons, completedMap]);

  const semLabel = semester === 'sem1' ? m.sem1Short : m.sem2Short;

  return (
    <div className="min-h-screen bg-[#f6fbf7] text-[#17302b] flex flex-col">
      {/* Locked 52px sticky top ribbon */}
      <header className="sticky top-0 z-30 w-full border-b border-[#cfe5d7] bg-white/95 backdrop-blur-sm shadow-[0_2px_10px_rgba(27,122,69,0.08)]">
        <div className="mx-auto flex h-[52px] max-w-[900px] items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={onBackToShelf}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-[#c6e0cf] bg-[#f4fbf6] px-3 text-xs font-extrabold text-[#1b7a45] hover:bg-[#e6f4ea] active:scale-95 transition cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>పుస్తకాలు</span>
          </button>

          <h1 className="min-w-0 truncate text-center text-sm sm:text-base font-extrabold text-[#17302b]">
            {m.emoji} {m.shortTitle}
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
              onClick={() => setSheetOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={sheetOpen}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[#b9d7f5] bg-[#eef6ff] px-3 text-xs font-extrabold text-[#174c85] hover:bg-[#dcecff] active:scale-95 transition cursor-pointer whitespace-nowrap"
            >
              <span>{semLabel}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[900px] flex-1 px-3 pt-4 pb-28 space-y-4">
        {/* Illustrated Hero Banner */}
        <section
          className={`overflow-hidden rounded-[26px] bg-gradient-to-br ${m.accent} text-white shadow-md`}
        >
          <div className="flex flex-col sm:flex-row sm:items-stretch">
            <div className="relative h-40 sm:h-auto sm:w-48 shrink-0 bg-white/15 p-2.5 flex items-center justify-center">
              <img
                src={SUBJECT_COVERS[subject]}
                alt={m.title}
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-2xl object-cover shadow-sm"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                    {m.emoji} {lessons.length} పాఠాలు
                  </span>
                  <h2 className="mt-1.5 text-xl font-extrabold leading-tight">{m.title}</h2>
                  <p className="mt-0.5 text-xs font-medium text-white/90">{m.subtitle}</p>
                </div>
                <SpeakButton text={m.speakIntro} lang={m.speakLang} size="sm" />
              </div>

              {/* Separate TB & WB progress bars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/15 px-3 py-2">
                  <div className="flex items-center justify-between text-[11px] font-extrabold">
                    <span>📘 Text Book</span>
                    <span className="tabular-nums">
                      {tbTotals.done}/{tbTotals.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/25">
                    <div
                      className="h-full rounded-full bg-[#ffe066] transition-all"
                      style={{width: `${tbTotals.pct}%`}}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-white/15 px-3 py-2">
                  <div className="flex items-center justify-between text-[11px] font-extrabold">
                    <span>✏️ Work Book</span>
                    <span className="tabular-nums">
                      {wbTotals.done}/{wbTotals.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/25">
                    <div
                      className="h-full rounded-full bg-[#8ef0b0] transition-all"
                      style={{width: `${wbTotals.pct}%`}}
                    />
                  </div>
                </div>
              </div>
              {/* Suri & Subbu cheerful tip inside hero card */}
              <SuriCheerSticker compact tone="cheer" message={m.cheerTip} />
            </div>
          </div>
        </section>

        {/* Always-Visible Chunky 3D 2-Column Semester 1 / Semester 2 Switcher */}
        <div
          role="tablist"
          aria-label="సెమిస్టర్ ఎంపిక"
          className="grid grid-cols-2 gap-2 rounded-[22px] border-2 border-[#cde3d5] bg-[#eef8f1] p-1.5 shadow-[0_3px_0_#d4e6da]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={semester === 'sem1'}
            onClick={() => setSemester('sem1')}
            className={`inline-flex min-h-[48px] items-center justify-between gap-1.5 rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              semester === 'sem1'
                ? 'bg-[#2466a8] text-white shadow-[0_3px_0_#164473]'
                : 'bg-white text-[#2c4f6e] border border-[#cfe0f0] hover:bg-[#edf5ff]'
            }`}
          >
            <span className="truncate">
              {semester === 'sem1' ? '✅ ' : ''}సెమిస్టర్ – 1
            </span>
            <span
              className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                semester === 'sem1'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#edf5ff] text-[#2466a8]'
              }`}
            >
              {sem1Lessons.length > 0 ? `${sem1Lessons.length} పాఠాలు` : 'త్వరలో'}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={semester === 'sem2'}
            onClick={() => setSemester('sem2')}
            className={`inline-flex min-h-[48px] items-center justify-between gap-1.5 rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              semester === 'sem2'
                ? 'bg-[#1b7a45] text-white shadow-[0_3px_0_#11522e]'
                : 'bg-white text-[#145a32] border border-[#c5e2d0] hover:bg-[#eef8f1]'
            }`}
          >
            <span className="truncate">
              {semester === 'sem2' ? '✅ ' : ''}సెమిస్టర్ – 2
            </span>
            <span
              className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                semester === 'sem2'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#eef8f1] text-[#1b7a45]'
              }`}
            >
              {sem2Lessons.length > 0 ? `${sem2Lessons.length} పాఠాలు` : 'త్వరలో'}
            </span>
          </button>
        </div>

        {/* Bilingual note for Maths (keeping both languages together) */}
        {subject === 'maths' && (
          <div className="rounded-2xl border border-[#f2c6d5] bg-[#fff5f8] px-4 py-2 text-center text-xs font-extrabold text-[#a22450]">
            🌐 తెలుగు & English రెండూ కలిపి ఉన్నాయి — పిల్లలు సులభంగా రెండు భాషల్లోనూ నేర్చుకోవచ్చు!
          </div>
        )}

        {/* Lesson Cards Grid OR Coming Soon Card */}
        {activeLessons.length === 0 ? (
          <section className="rounded-[24px] border-2 border-dashed border-[#c6e0cf] bg-white p-8 text-center shadow-xs space-y-3">
            <div className="text-4xl">📚</div>
            <h3 className="text-lg font-extrabold text-[#17302b]">
              {semester === 'sem1'
                ? subject === 'maths'
                  ? 'సెమిస్టర్ – 1 పాఠాలు త్వరలో వస్తున్నాయి! / Semester 1 lessons coming soon!'
                  : 'సెమిస్టర్ – 1 పాఠాలు త్వరలో వస్తున్నాయి!'
                : subject === 'maths'
                  ? 'సెమిస్టర్ – 2 పాఠాలు త్వరలో వస్తున్నాయి! / Semester 2 lessons coming soon!'
                  : 'సెమిస్టర్ – 2 పాఠాలు త్వరలో వస్తున్నాయి!'}
            </h3>
            <p className="text-xs sm:text-sm font-medium text-[#526c5f] max-w-md mx-auto">
              {subject === 'maths'
                ? `ప్రస్తుతం అన్ని ${m.shortTitle} పాఠాలు సెమిస్టర్ – ${semester === 'sem1' ? '2' : '1'} లో సిద్ధంగా ఉన్నాయి. / All Maths lessons are ready in Semester ${semester === 'sem1' ? '2' : '1'}.`
                : `ప్రస్తుతం అన్ని ${m.shortTitle} పాఠాలు సెమిస్టర్ – ${semester === 'sem1' ? '2' : '1'} లో సిద్ధంగా ఉన్నాయి.`}
            </p>
            <button
              type="button"
              onClick={() => setSemester(semester === 'sem1' ? 'sem2' : 'sem1')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#1b7a45] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#11522e] active:translate-y-0.5 cursor-pointer"
            >
              <span>
                {subject === 'maths'
                  ? `సెమిస్టర్ – ${semester === 'sem1' ? '2' : '1'} / Semester ${semester === 'sem1' ? '2' : '1'} →`
                  : `సెమిస్టర్ – ${semester === 'sem1' ? '2' : '1'} పాఠాలకు వెళ్ళండి →`}
              </span>
            </button>
          </section>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeLessons.map((lesson, idx) => {
              const tbLesson = getTextbookLesson(lesson.id);
              const tbTotal = tbLesson ? getTextbookStepCount(lesson.id) : 0;
              const tbDone = tbLesson
                ? tbLesson.steps.filter(
                    (s) => s.card.type !== 'continued' && completedMap[`tb:${lesson.id}:${s.id}`],
                  ).length
                : 0;
              const wbDone = lesson.steps.filter((s) => completedMap[`${lesson.id}:${s.id}`]).length;
              const wbTotal = lesson.steps.length;
              const level = levels[lesson.id];
              const coverUrl = getLessonCoverUrl(lesson.id, lesson.subject);

              return (
                <article
                  key={lesson.id}
                  className="overflow-hidden rounded-[28px] border-2 border-[#c2e1ce] bg-white shadow-[0_5px_0_#d4e8db,0_8px_18px_rgba(27,122,69,0.08)] flex flex-col"
                >
                  {/* Top Real Textbook Cover Preview Container */}
                  <div
                    className={`relative h-48 w-full bg-gradient-to-b ${m.cardStrip} p-2.5 flex items-center justify-center border-b-2 border-[#edf3ef]`}
                  >
                    <img
                      src={coverUrl}
                      alt={lesson.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full rounded-2xl bg-white object-contain p-1 shadow-xs"
                    />

                    {/* Circular numbered chapter badge (top-left) */}
                    <span className="absolute left-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#1b7a45] text-sm font-extrabold text-white shadow-md tabular-nums">
                      {idx + 1}
                    </span>

                    {/* Month pill (top-right) */}
                    {lesson.month && (
                      <span className="absolute right-3.5 top-3.5 rounded-full border border-[#d6e8dc] bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#17302b] shadow-xs">
                        {lesson.month}
                      </span>
                    )}

                    {/* Optional Self-Check Level badge (bottom-right) */}
                    {level && (
                      <span
                        title={level}
                        className="absolute bottom-3 right-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e3d29b] bg-white/95 text-base shadow-sm"
                      >
                        {LEVEL_EMOJI[level]}
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                    <div>
                      <p className="text-[11px] font-extrabold text-[#1b7a45]">
                        {lesson.number} · {lesson.focusBadge}
                      </p>
                      <h3 className="mt-1 text-lg sm:text-[19px] font-extrabold leading-snug text-[#17302b]">
                        {lesson.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#4f6a5c] line-clamp-2">
                        {lesson.subtitle}
                      </p>
                    </div>

                    {/* Two big chunky 3D Read & Play buttons */}
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onSelectLesson(lesson, tbLesson ? 'tb' : 'wb')}
                        disabled={!tbLesson}
                        className={`inline-flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-3 py-2 text-white transition cursor-pointer ${
                          tbLesson
                            ? 'bg-[#2466a8] shadow-[0_4px_0_#164473] hover:bg-[#1e5a96] active:translate-y-0.5 active:shadow-none'
                            : 'bg-[#9bb3cb] cursor-not-allowed opacity-70'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold whitespace-nowrap">
                          <BookOpen className="h-4 w-4 shrink-0" />
                          <span>{m.tbBtnLabel}</span>
                        </span>
                        <span className="text-[10px] font-bold text-white/90 tabular-nums">
                          {tbLesson ? `Text Book · ${tbDone}/${tbTotal}` : 'త్వరలో'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectLesson(lesson, 'wb')}
                        className="inline-flex min-h-[52px] flex-col items-center justify-center rounded-2xl bg-[#1b7a45] px-3 py-2 text-white shadow-[0_4px_0_#11522e] hover:bg-[#156337] active:translate-y-0.5 active:shadow-none transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold whitespace-nowrap">
                          <PencilLine className="h-4 w-4 shrink-0" />
                          <span>{m.wbBtnLabel}</span>
                        </span>
                        <span className="text-[10px] font-bold text-white/90 tabular-nums">
                          Work Book · {wbDone}/{wbTotal}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Slide-up Sheet: Semester Switcher + Front Matter + Misconception Posters */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#17302b]/45 backdrop-blur-sm sm:items-center"
          onClick={() => setSheetOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={`${m.shortTitle} మెనూ`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] max-h-[85dvh] overflow-y-auto rounded-t-[28px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[28px] space-y-4 animate-pop-in"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#17302b]">
                {m.emoji} {m.shortTitle} · పుస్తక వివరాలు
              </h2>
              <button
                type="button"
                aria-label="మూసివేయి"
                onClick={() => setSheetOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#eef5f0] text-[#355543] hover:bg-[#dcebe1] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Semester switcher */}
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-[#4f6a5c]">సెమిస్టర్ ఎంచుకోండి</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSemester('sem1');
                    setSheetOpen(false);
                  }}
                  className={`min-h-[44px] rounded-xl border-2 text-xs font-extrabold cursor-pointer ${
                    semester === 'sem1'
                      ? 'border-[#1b7a45] bg-[#1b7a45] text-white'
                      : 'border-[#cde3d5] bg-[#f4fbf6] text-[#17302b]'
                  }`}
                >
                  సెమిస్టర్ – 1 ({sem1Lessons.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSemester('sem2');
                    setSheetOpen(false);
                  }}
                  className={`min-h-[44px] rounded-xl border-2 text-xs font-extrabold cursor-pointer ${
                    semester === 'sem2'
                      ? 'border-[#1b7a45] bg-[#1b7a45] text-white'
                      : 'border-[#cde3d5] bg-[#f4fbf6] text-[#17302b]'
                  }`}
                >
                  సెమిస్టర్ – 2 ({sem2Lessons.length})
                </button>
              </div>
            </div>

            {/* Front Matter Links */}
            {onOpenFrontMatter && m.frontMatter.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#4f6a5c]">ముఖచిత్రం & అనుబంధ అంశాలు</p>
                <div className="grid grid-cols-2 gap-2">
                  {m.frontMatter.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSheetOpen(false);
                        onOpenFrontMatter(item.id);
                      }}
                      className="flex items-center gap-2 rounded-2xl border border-[#d4e8db] bg-[#f6fbf7] px-3 py-2.5 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] cursor-pointer"
                    >
                      <span className="text-base shrink-0">{item.emoji}</span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Misconception Posters Button */}
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                onOpenMisconceptions(subject);
              }}
              className="w-full flex items-center justify-between gap-3 rounded-2xl border-2 border-[#f2c6d5] bg-[#fff5f8] px-4 py-3 text-left text-sm font-extrabold text-[#c42a60] hover:bg-[#ffe8f0] cursor-pointer"
            >
              <span>💡 అపోహల పోస్టర్లు ({m.posterCount})</span>
              <span className="rounded-lg bg-white px-2.5 py-0.5 text-xs border border-[#f2c6d5] whitespace-nowrap shrink-0">
                తెరవండి →
              </span>
            </button>
          </section>
        </div>
      )}
    </div>
  );
};
