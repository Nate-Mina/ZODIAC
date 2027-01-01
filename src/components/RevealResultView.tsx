import React, { useState } from 'react';
import {
  Download,
  Share2,
  Copy,
  Check,
  RotateCcw,
  Calendar,
  ArrowDown,
  Edit3,
  Sparkles,
  CheckCircle2,
  Flame,
  Droplets,
  Wind,
  Mountain,
} from 'lucide-react';
import { ZODIAC_META } from '../data/zodiacData';
import { AnswerValue, StatisticalResult } from '../types';
import { downloadResultCardPng } from '../utils/shareCardCanvas';
import { AnswersGrid } from './AnswersGrid';

interface RevealResultViewProps {
  stats: StatisticalResult;
  answers: Record<number, AnswerValue>;
  effectiveProfiles: Record<string, number[]>;
  totalQuestions: number;
  subjectName: string;
  birthDate: string;
  onCheckBirthday: (dateStr: string) => void;
  onSelectAnswer: (questionId: number, val: AnswerValue) => void;
  onRetake: () => void;
  onReviewAnswers: () => void;
  onOpenShareModal: () => void;
  onScrollToStats: () => void;
  onScrollToScoreboard: () => void;
  isSaving: boolean;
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

export const RevealResultView: React.FC<RevealResultViewProps> = ({
  stats,
  answers,
  effectiveProfiles,
  totalQuestions,
  subjectName,
  birthDate,
  onCheckBirthday,
  onSelectAnswer,
  onRetake,
  onReviewAnswers,
  onOpenShareModal,
  onScrollToStats,
  onScrollToScoreboard,
  isSaving,
}) => {
  const [birthdayDraft, setBirthdayDraft] = useState(birthDate);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);

  const guessedMeta = ZODIAC_META[stats.guessedSign] || ZODIAC_META.Aries;
  const topFit = stats.rankings[0];
  const actualSign = stats.actualSign;
  const actualMeta = actualSign ? ZODIAC_META[actualSign] : null;
  const actualRank = actualSign
    ? stats.rankings.findIndex((r) => r.sign === actualSign) + 1
    : null;
  const isExactHit = Boolean(
    actualSign && actualSign.toLowerCase() === stats.guessedSign.toLowerCase()
  );
  const isTopThree = Boolean(actualRank && actualRank <= 3);

  const handleDownloadCard = () => {
    downloadResultCardPng({
      guessedSign: stats.guessedSign,
      actualSign,
      topPct: topFit?.pct || stats.observedPct,
      answeredCount: stats.evaluated,
      totalQuestions,
      rankings: stats.rankings,
      subjectName: subjectName.trim() || undefined,
    });
    setDownloadedCard(true);
    window.setTimeout(() => setDownloadedCard(false), 2500);
  };

  const handleCopySummary = () => {
    const verification = actualSign
      ? isExactHit
        ? `Exact match with my real sign (${actualSign})!`
        : `My real sign is ${actualSign} (ranked #${actualRank} of 12).`
      : 'Tested without entering my birthday.';
    const text = `Zodiac Sign Guesser predicted ${stats.guessedSign} ${guessedMeta.symbol} (${(
      topFit?.pct || 0
    ).toFixed(0)}% match) based on ${stats.evaluated}/${totalQuestions} choices. ${verification}`;
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2200);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCheckBirthday(birthdayDraft);
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16 animate-reveal space-y-8">
      {/* Interactive Editable Compact List of All Answers */}
      <AnswersGrid
        stats={stats}
        answers={answers}
        effectiveProfiles={effectiveProfiles}
        birthDate={birthDate}
        onCheckBirthday={onCheckBirthday}
        onSelectAnswer={onSelectAnswer}
      />

      {/* Main Shareable Reveal Card */}
      <div className="bg-gradient-to-br from-indigo-950/90 via-slate-900 to-purple-950/80 border border-indigo-500/40 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 relative">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Left: Symbol Hero Panel */}
        <div className="md:col-span-5 relative bg-slate-950/60 border-b md:border-b-0 md:border-r border-indigo-500/20 min-h-[260px] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center text-6xl font-bold shadow-2xl shadow-indigo-500/30 mb-5">
            {guessedMeta.symbol}
          </div>
          <div className="font-mono text-3xl font-black text-emerald-400 tabular-nums">
            {(topFit?.pct || 0).toFixed(0)}%
          </div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-300 mt-1">
            Trait Alignment
          </div>
          <div className="text-xs font-mono text-slate-300 tabular-nums mt-2">
            {(topFit?.likelihoodPct || 0).toFixed(0)}% relative likelihood
          </div>
          <div className="text-[11px] font-mono text-slate-400 mt-1.5">
            {stats.isTie ? (
              <span className="text-amber-300">Tie broken by signature traits</span>
            ) : stats.confidenceLevel === 'high' ? (
              <span className="text-emerald-300">
                High confidence (+{stats.traitLead} trait lead)
              </span>
            ) : stats.confidenceLevel === 'moderate' ? (
              <span className="text-indigo-300">
                Moderate lead (+{stats.traitLead} traits)
              </span>
            ) : (
              <span className="text-slate-400">
                Close call (+{stats.traitLead} trait{stats.traitLead === 1 ? '' : 's'})
              </span>
            )}
          </div>
        </div>

        {/* Right: Sign Reveal Copy & Actions */}
        <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-between space-y-7 relative z-10">
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>
                {subjectName ? `${subjectName}'s Guessed Sign` : 'Your Guessed Zodiac Sign'}
                {isSaving ? ' · Saving…' : ''}
              </span>
            </div>

            <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none">
              {guessedMeta.name}
            </h2>

            <div className="text-xs sm:text-sm text-slate-300 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="inline-flex items-center gap-1">
                {getElementIcon(guessedMeta.element)}
                <span>{guessedMeta.element} Element</span>
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Ruler: {guessedMeta.ruler}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-400">{guessedMeta.dates}</span>
            </div>

            <p className="text-base text-slate-200 leading-relaxed pt-1">
              {guessedMeta.tagline}
            </p>

            <div className="text-xs text-slate-400 pt-0.5">
              {guessedMeta.traits.join(' · ')}
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">
                {stats.evaluated}/{totalQuestions} choices evaluated
              </span>
            </div>
          </div>

          {/* Card Download & Share Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadCard}
              className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/25 transition-all flex items-center gap-2 cursor-pointer"
            >
              {downloadedCard ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{downloadedCard ? 'Card Saved' : 'Download Result Card'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="px-4 py-2.5 bg-slate-950/70 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenShareModal}
              className="px-4 py-2.5 bg-slate-950/70 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Invite Friends</span>
            </button>
          </div>
        </div>

        {/* All 12 Closest Signs Underneath */}
        <div className="md:col-span-12 border-t border-indigo-500/20 bg-slate-950/40 px-6 py-5 sm:px-8 sm:py-6 space-y-3 relative z-10">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span>All 12 closest signs</span>
            <span>Likelihood · Match</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
            {stats.rankings.map((r, idx) => {
              const m = ZODIAC_META[r.sign];
              const isLeader = idx === 0;
              const isActualSign = Boolean(actualSign && r.sign === actualSign);
              return (
                <div key={r.sign} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                    <span
                      className={`truncate flex items-center gap-1.5 ${
                        isLeader
                          ? 'text-white font-bold'
                          : isActualSign
                          ? 'text-emerald-300 font-semibold'
                          : idx < 3
                          ? 'text-slate-200 font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      <span className="font-mono text-[11px] text-slate-500 w-6 shrink-0 tabular-nums">
                        #{idx + 1}
                      </span>
                      <span className={m?.color}>{m?.symbol}</span>
                      <span className="truncate">{r.sign}</span>
                      {isActualSign && (
                        <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                          · Actual
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0 font-mono tabular-nums">
                      <span className="text-[11px] text-slate-500 hidden sm:inline">
                        {r.matches}/{r.evaluated}
                      </span>
                      <span
                        className={`text-xs w-11 text-right ${
                          isLeader
                            ? 'text-emerald-400 font-bold'
                            : idx < 3
                            ? 'text-indigo-300 font-semibold'
                            : 'text-slate-300'
                        }`}
                      >
                        {r.likelihoodPct.toFixed(1)}%
                      </span>
                      <span className="text-[11px] text-slate-400 w-9 text-right">
                        {r.pct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isLeader
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-400'
                          : isActualSign
                          ? 'bg-emerald-500/80'
                          : idx < 3
                          ? 'bg-indigo-500/70'
                          : 'bg-slate-600/80'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(2, r.likelihoodPct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inline Real Birthday Verification Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-xl">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-white">
            How close was the guess?
          </h3>
          {actualSign && actualMeta ? (
            <p className="text-sm text-slate-300 flex flex-wrap items-center gap-1.5">
              <span>Real sign:</span>
              <span className="font-bold text-white">{actualMeta.symbol} {actualSign}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              {isExactHit ? (
                <span className="text-emerald-400 font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Exact hit (#1 of 12)
                </span>
              ) : isTopThree ? (
                <span className="text-indigo-300 font-semibold">
                  Close — ranked #{actualRank} of 12
                </span>
              ) : (
                <span className="text-slate-400">Ranked #{actualRank} of 12</span>
              )}
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-400">Logged to scoreboard</span>
            </p>
          ) : (
            <p className="text-sm text-slate-400">
              Enter a birthday to compare against reality and update the accuracy scoreboard.
            </p>
          )}
        </div>

        <form onSubmit={handleVerifySubmit} className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
            <input
              type="date"
              value={birthdayDraft}
              onChange={(e) => setBirthdayDraft(e.target.value)}
              aria-label="Enter real birthday to check guess"
              className="bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm font-mono text-slate-100 [color-scheme:dark] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={!birthdayDraft}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-40 cursor-pointer"
          >
            {actualSign ? 'Update Birthday' : 'Check Accuracy'}
          </button>
        </form>
      </div>

      {/* Secondary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm px-1">
        <div className="flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={onRetake}
            className="text-slate-200 hover:text-indigo-400 flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Take again</span>
          </button>
          <button
            type="button"
            onClick={onReviewAnswers}
            className="text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>Change an answer</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={onScrollToScoreboard}
            className="text-slate-400 hover:text-indigo-400 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Scoreboard</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onScrollToStats}
            className="text-slate-400 hover:text-indigo-400 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Optional statistics</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
