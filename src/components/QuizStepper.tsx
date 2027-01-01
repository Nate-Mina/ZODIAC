import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Flame,
  Droplets,
  Wind,
  Mountain,
  Shuffle,
  Keyboard,
} from 'lucide-react';
import { QUESTIONS, ZODIAC_META } from '../data/zodiacData';
import { AnswerValue, SignRanking, StatisticalResult, SubjectSummary, TraitQuestion } from '../types';
import { AnswersGrid } from './AnswersGrid';

interface QuizStepperProps {
  hasStarted: boolean;
  onStart: () => void;
  currentIndex: number;
  setCurrentIndex: (idx: number) => void;
  answers: Record<number, AnswerValue>;
  onSelectAnswer: (questionId: number, val: AnswerValue) => void;
  answeredCount: number;
  guessedSign: string | null;
  rankings: SignRanking[];
  onReveal: () => void;
  subjectId: string;
  setSubjectId: (id: string) => void;
  subjectName: string;
  setSubjectName: (name: string) => void;
  birthDate: string;
  setBirthDate: (date: string) => void;
  raterName: string;
  setRaterName: (name: string) => void;
  relationship: string;
  setRelationship: (rel: string) => void;
  recentSubjects: SubjectSummary[];
  onSelectRecentSubject: (s: SubjectSummary) => void;
  onReset: () => void;
  stats: StatisticalResult;
  effectiveProfiles: Record<string, number[]>;
  onCheckBirthday: (dateStr: string) => void;
  orderedQuestions: TraitQuestion[];
  isShuffled: boolean;
  onToggleShuffle: () => void;
  hasResumedSession?: boolean;
}

const getElementIcon = (element: string) => {
  switch (element) {
    case 'Fire':
      return <Flame className="w-3.5 h-3.5 text-rose-400" />;
    case 'Water':
      return <Droplets className="w-3.5 h-3.5 text-cyan-400" />;
    case 'Air':
      return <Wind className="w-3.5 h-3.5 text-sky-400" />;
    case 'Earth':
      return <Mountain className="w-3.5 h-3.5 text-emerald-400" />;
    default:
      return <Sparkles className="w-3.5 h-3.5 text-indigo-400" />;
  }
};

export const QuizStepper: React.FC<QuizStepperProps> = ({
  hasStarted,
  onStart,
  currentIndex,
  setCurrentIndex,
  answers,
  onSelectAnswer,
  answeredCount,
  guessedSign,
  rankings,
  onReveal,
  subjectId,
  setSubjectId,
  subjectName,
  setSubjectName,
  birthDate,
  setBirthDate,
  raterName,
  setRaterName,
  relationship,
  setRelationship,
  recentSubjects,
  onSelectRecentSubject,
  onReset,
  stats,
  effectiveProfiles,
  onCheckBirthday,
  orderedQuestions,
  isShuffled,
  onToggleShuffle,
  hasResumedSession = false,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [direction, setDirection] = useState<number>(1);
  const prevIndexRef = useRef<number>(currentIndex);

  useEffect(() => {
    if (currentIndex !== prevIndexRef.current) {
      setDirection(currentIndex > prevIndexRef.current ? 1 : -1);
      prevIndexRef.current = currentIndex;
    }
  }, [currentIndex]);

  const totalQuestions = orderedQuestions.length || QUESTIONS.length;

  const navigateToIndex = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(totalQuestions - 1, targetIdx));
    if (clamped !== currentIndex) {
      setDirection(clamped > currentIndex ? 1 : -1);
      prevIndexRef.current = clamped;
      setCurrentIndex(clamped);
    }
  };

  const currentQuestion = orderedQuestions[currentIndex] || orderedQuestions[0] || QUESTIONS[0];
  const selected = answers[currentQuestion.id];
  const isLast = currentIndex === totalQuestions - 1;
  const guessedMeta = guessedSign ? ZODIAC_META[guessedSign] : null;
  const topFit = rankings[0];

  const handleChoose = (val: AnswerValue) => {
    onSelectAnswer(currentQuestion.id, val);
    if (!isLast) {
      window.setTimeout(() => {
        navigateToIndex(currentIndex + 1);
      }, 180);
    }
  };

  useEffect(() => {
    if (!hasStarted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.key === 'a' || e.key === 'A' || e.key === '1') {
        e.preventDefault();
        handleChoose(1);
      } else if (e.key === 'b' || e.key === 'B' || e.key === '2') {
        e.preventDefault();
        handleChoose(0);
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleChoose('not_sure');
      } else if (e.key === 'r' || e.key === 'R') {
        if (answeredCount > 0) {
          e.preventDefault();
          onReveal();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateToIndex(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (isLast && answeredCount > 0) onReveal();
        else navigateToIndex(currentIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // ── Welcome Hero View (Slate / Indigo / Purple Theme) ──────────────
  if (!hasStarted) {
    const zodiacPreview = Object.values(ZODIAC_META);
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16">
        <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left: Headline & Primary CTA */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-mono uppercase tracking-wider text-indigo-300">
                {QUESTIONS.length} Balanced Choices · No Birthday Needed
              </p>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
                Can everyday choices guess your{' '}
                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Zodiac sign
                </span>
                ?
              </h1>

              <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                Answer thirty-six grounded questions (three per sign) one card at a time. Watch the live likelihood of each sign update after every answer, then reveal your result card and see which choices aligned with your real sign.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onStart}
                  className="px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{answeredCount > 0 ? 'Resume Quiz' : 'Start Quiz'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onToggleShuffle}
                  aria-pressed={isShuffled}
                  className={`px-4 py-3.5 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isShuffled
                      ? 'bg-indigo-950/80 border-indigo-500/60 text-indigo-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{isShuffled ? 'Shuffled: On' : 'Shuffle order'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowDetails((v) => !v)}
                  className="px-3 py-3.5 text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{showDetails ? 'Hide optional details' : 'Add name or peer details'}</span>
                  {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                <span>12 signs × 3 types each</span>
                <span aria-hidden="true">·</span>
                <span>Fair 47–50% Option A/B split</span>
                <span aria-hidden="true">·</span>
                <span>Auto-saves progress</span>
                {hasResumedSession && answeredCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-400 font-medium">
                      Saved session ready ({answeredCount}/{totalQuestions})
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Right: 12-Sign Constellation Grid Preview */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                {zodiacPreview.map((z) => (
                  <div
                    key={z.name}
                    className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-center flex flex-col items-center justify-center gap-1"
                  >
                    <span className={`text-2xl leading-none ${z.color}`}>{z.symbol}</span>
                    <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                      {z.name}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400 text-center">
                All twelve archetypes balanced so every sign can uniquely reach 100%.
              </p>
            </div>
          </div>

          {/* Optional Subject / Rater Setup */}
          {showDetails && (
            <div className="relative z-10 pt-6 mt-8 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-question-enter">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Person&apos;s name
                </label>
                <input
                  type="text"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="e.g. Alex"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Tracking ID
                </label>
                <input
                  type="text"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  placeholder="SUBJ-104"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Evaluator name
                </label>
                <input
                  type="text"
                  value={raterName}
                  onChange={(e) => setRaterName(e.target.value)}
                  placeholder="Self or peer name"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Relationship
                </label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="Self">Taking it myself</option>
                  <option value="Close Friend">Close Friend</option>
                  <option value="Partner">Partner / Spouse</option>
                  <option value="Family Member">Family Member</option>
                  <option value="Coworker">Coworker / Peer</option>
                  <option value="Acquaintance">Acquaintance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Birthday (optional)
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm font-mono text-slate-100 [color-scheme:dark] focus:outline-none focus:border-indigo-500"
                />
              </div>

              {recentSubjects.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Load saved subject
                  </label>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const found = recentSubjects.find((s) => s.subjectId === e.target.value);
                      if (found) onSelectRecentSubject(found);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="" disabled>Select recent…</option>
                    {recentSubjects.map((s) => (
                      <option key={s.subjectId} value={s.subjectId}>
                        {s.subjectName || s.subjectId} ({s.calculatedSign || 'Unverified'})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // ── Active Step-by-Step Quiz Workspace ──────────────────────────────
  const progressPct = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const totalAnsweredCount = orderedQuestions.filter((q) => {
    const v = answers[q.id];
    return v === 1 || v === 0 || v === 'not_sure';
  }).length;
  const allQuestionsAnswered = totalAnsweredCount === totalQuestions;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16">
      {/* Top Editable Compact Answers List when all questions have been answered */}
      {allQuestionsAnswered && (
        <div className="mb-8">
          <AnswersGrid
            stats={stats}
            answers={answers}
            effectiveProfiles={effectiveProfiles}
            birthDate={birthDate}
            onCheckBirthday={onCheckBirthday}
            onSelectAnswer={onSelectAnswer}
          />
        </div>
      )}

      {/* Progress Bar */}
      <div className="mb-8 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2 font-mono tabular-nums">
            <span className="text-indigo-400 font-bold">
              Step {String(currentIndex + 1).padStart(2, '0')} / {totalQuestions}
            </span>
            <span aria-hidden="true">·</span>
            <span>{answeredCount} answered</span>
            {hasResumedSession && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline text-emerald-400">Saved locally</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-pressed={isShuffled}
              className={`text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                isShuffled ? 'text-indigo-300 font-semibold' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Shuffle className="w-3 h-3" />
              <span>{isShuffled ? 'Shuffled' : 'Shuffle'}</span>
            </button>
            {answeredCount >= 3 && (
              <button
                type="button"
                onClick={onReveal}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
              >
                Reveal early
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              className="text-xs text-slate-400 hover:text-slate-100 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Start over</span>
            </button>
          </div>
        </div>

        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main 2-column layout: Single Question Card + Live Likelihood Card */}
      <MotionConfig reducedMotion="user">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Step-by-step Question Card with smooth directional slide & fade */}
          <div className="lg:col-span-8 space-y-5">
            <div className="overflow-hidden rounded-2xl">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={currentQuestion.id}
                  custom={direction}
                  initial={{ opacity: 0, x: direction >= 0 ? 32 : -32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction >= 0 ? -32 : 32 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-9 shadow-xl"
                >
                  <div className="flex items-center gap-2.5 mb-5">
                    <span className="w-7 h-7 rounded-lg bg-indigo-950/90 border border-indigo-500/40 text-indigo-300 font-mono font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                      {currentQuestion.id}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Trait {currentIndex + 1} of {totalQuestions}
                    </span>
                  </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug mb-7">
              {currentQuestion.title}
            </h2>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleChoose(1)}
                className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-all duration-150 cursor-pointer flex items-center justify-between gap-4 group ${
                  selected === 1
                    ? 'border-indigo-500 bg-indigo-500/15 text-white shadow-md shadow-indigo-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:bg-slate-800/70 hover:border-slate-700 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`font-mono text-xs w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      selected === 1
                        ? 'border-indigo-400 bg-indigo-500 text-white font-bold'
                        : 'border-slate-700 text-slate-400 group-hover:border-indigo-500/60'
                    }`}
                  >
                    A
                  </span>
                  <span className="text-sm sm:text-base font-medium leading-snug">
                    {currentQuestion.optionA}
                  </span>
                </div>
                <div
                  className={`w-3.5 h-3.5 rounded-full border shrink-0 transition-all ${
                    selected === 1
                      ? 'border-indigo-400 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]'
                      : 'border-slate-600'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => handleChoose(0)}
                className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-all duration-150 cursor-pointer flex items-center justify-between gap-4 group ${
                  selected === 0
                    ? 'border-indigo-500 bg-indigo-500/15 text-white shadow-md shadow-indigo-500/10'
                    : 'border-slate-800 bg-slate-950/60 hover:bg-slate-800/70 hover:border-slate-700 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`font-mono text-xs w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      selected === 0
                        ? 'border-indigo-400 bg-indigo-500 text-white font-bold'
                        : 'border-slate-700 text-slate-400 group-hover:border-indigo-500/60'
                    }`}
                  >
                    B
                  </span>
                  <span className="text-sm sm:text-base font-medium leading-snug">
                    {currentQuestion.optionB}
                  </span>
                </div>
                <div
                  className={`w-3.5 h-3.5 rounded-full border shrink-0 transition-all ${
                    selected === 0
                      ? 'border-indigo-400 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]'
                      : 'border-slate-600'
                  }`}
                />
              </button>

              <div className="pt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleChoose('not_sure')}
                  className={`text-xs py-2 px-3 rounded-lg transition-colors cursor-pointer ${
                    selected === 'not_sure'
                      ? 'text-slate-100 bg-slate-800 border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Not sure / skip this one
                </button>
                <span className="hidden sm:inline text-[11px] font-mono text-slate-500">
                  Keys: A, B, or S to skip
                </span>
              </div>
            </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Step Navigation Bar */}
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigateToIndex(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none transition-colors flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              {isLast ? (
                <button
                  type="button"
                  onClick={onReveal}
                  disabled={answeredCount === 0}
                  className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 disabled:opacity-40 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Reveal my sign</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigateToIndex(currentIndex + 1)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-indigo-500/60 text-sm text-slate-100 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Jump Dot Rail */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1" aria-label="Jump to question">
              {orderedQuestions.map((q, idx) => {
                const a = answers[q.id];
                const isAnswered = a === 1 || a === 0 || a === 'not_sure';
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => navigateToIndex(idx)}
                    title={`Question ${q.id}: ${q.title}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      isCurrent
                        ? 'w-6 bg-indigo-500'
                        : isAnswered
                        ? 'w-2 bg-indigo-400/50 hover:bg-indigo-400'
                        : 'w-2 bg-slate-800 hover:bg-slate-600'
                    }`}
                  />
                );
              })}
            </div>

            {/* Compact Keyboard Shortcut Legend */}
            <div className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-slate-500">
                <Keyboard className="w-3.5 h-3.5" />
                <span>Shortcuts</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-200">A</kbd>
                <span>/</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-200">1</kbd>
                <span>Option A</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-200">B</kbd>
                <span>/</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-200">2</kbd>
                <span>Option B</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-200">S</kbd>
                <span>Skip</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-200">←</kbd>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-200">→</kbd>
                <span>Move</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-slate-200">R</kbd>
                <span>Reveal</span>
              </span>
            </div>
          </div>

          {/* Right: Live Likelihood for All 12 Signs */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-gradient-to-br from-indigo-950/90 via-slate-900 to-purple-950/80 border border-indigo-500/40 rounded-2xl p-5 shadow-2xl space-y-4 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-36 h-36 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-300 font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Live Sign Likelihood</span>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {answeredCount}/{QUESTIONS.length}
                </span>
              </div>

              {answeredCount === 0 || !guessedMeta || !topFit ? (
                <p className="text-xs text-slate-300 leading-relaxed">
                  Every sign starts evenly at <span className="font-mono text-indigo-300">8.3%</span>. Answer a question to watch all twelve update live.
                </p>
              ) : (
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center text-2xl font-bold shadow-lg shadow-indigo-500/30 shrink-0">
                    {guessedMeta.symbol}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xl font-black text-white leading-tight truncate">
                      {guessedMeta.name}
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5 flex flex-wrap items-center gap-1.5">
                      {getElementIcon(guessedMeta.element)}
                      <span>{guessedMeta.element}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-bold tabular-nums text-emerald-400">
                        {topFit.likelihoodPct.toFixed(1)}% likely
                      </span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-400">
                      {topFit.matches}/{topFit.evaluated} traits matched ({topFit.pct.toFixed(0)}%)
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1.5 pt-3 border-t border-indigo-500/20">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400 pb-1">
                  <span>All 12 signs</span>
                  <span>Match · Likely</span>
                </div>
                {rankings.map((r, i) => {
                  const meta = ZODIAC_META[r.sign];
                  const isLeader = answeredCount > 0 && i === 0;
                  const isTopThree = answeredCount > 0 && i < 3;
                  return (
                    <div key={r.sign} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[11px] leading-tight gap-2">
                        <span
                          className={`truncate flex items-center gap-1.5 ${
                            isLeader
                              ? 'text-white font-bold'
                              : isTopThree
                              ? 'text-slate-200 font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          <span className="font-mono text-[10px] text-slate-500 w-4 shrink-0 tabular-nums">
                            {answeredCount > 0 ? `#${i + 1}` : '—'}
                          </span>
                          <span className={isLeader ? 'text-indigo-300' : meta?.color}>
                            {meta?.symbol}
                          </span>
                          <span className="truncate">{r.sign}</span>
                        </span>
                        <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                          {answeredCount > 0 && (
                            <span className="text-[10px] text-slate-500">
                              {r.matches}/{r.evaluated}
                            </span>
                          )}
                          <span
                            className={`w-10 text-right ${
                              isLeader
                                ? 'text-emerald-400 font-bold'
                                : isTopThree
                                ? 'text-indigo-300 font-semibold'
                                : 'text-slate-400'
                            }`}
                          >
                            {r.likelihoodPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${
                            isLeader
                              ? 'bg-gradient-to-r from-indigo-500 to-purple-400'
                              : isTopThree
                              ? 'bg-indigo-500/70'
                              : 'bg-slate-600/80'
                          }`}
                          initial={false}
                          animate={{ width: `${Math.min(100, Math.max(1.5, r.likelihoodPct))}%` }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {answeredCount > 0 && guessedMeta && (
                <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                  {guessedMeta.tagline}
                </p>
              )}
            </div>
          </aside>
        </div>
      </MotionConfig>
    </section>
  );
};
