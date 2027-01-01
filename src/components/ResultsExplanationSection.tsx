import React from 'react';
import { BookOpen, CheckCircle2, XCircle, Sparkles, Flame, Mountain, Wind, Droplets } from 'lucide-react';
import { QUESTIONS, ZODIAC_META } from '../data/zodiacData';
import { AnswerValue, StatisticalResult } from '../types';

interface ResultsExplanationSectionProps {
  stats: StatisticalResult;
  answers: Record<number, AnswerValue>;
  effectiveProfiles: Record<string, number[]>;
  actualSignOverride: string | null;
  subjectName: string;
  onOpenSubmitModal?: () => void;
}

const getElementIcon = (element: string) => {
  switch (element) {
    case 'Fire':
      return <Flame className="w-4 h-4 text-rose-400" />;
    case 'Earth':
      return <Mountain className="w-4 h-4 text-emerald-400" />;
    case 'Air':
      return <Wind className="w-4 h-4 text-sky-400" />;
    case 'Water':
      return <Droplets className="w-4 h-4 text-cyan-400" />;
    default:
      return <Sparkles className="w-4 h-4 text-indigo-400" />;
  }
};

export const ResultsExplanationSection: React.FC<ResultsExplanationSectionProps> = ({
  stats,
  answers,
  effectiveProfiles,
  actualSignOverride,
  subjectName,
  onOpenSubmitModal,
}) => {
  const hasAnswers = stats.evaluated > 0;
  const guessedSign = stats.guessedSign;
  const guessedMeta = ZODIAC_META[guessedSign] || ZODIAC_META.Aries;
  const topFit = stats.rankings[0];
  const runnerUp = stats.rankings[1];
  const runnerUpMeta = runnerUp ? ZODIAC_META[runnerUp.sign] : null;
  const actualSign = actualSignOverride || stats.actualSign;
  const actualMeta = actualSign ? ZODIAC_META[actualSign] : null;
  const actualRank = actualSign
    ? stats.rankings.findIndex((r) => r.sign === actualSign) + 1
    : null;
  const actualRanking = actualSign
    ? stats.rankings.find((r) => r.sign === actualSign)
    : null;

  const leadingElement =
    stats.elementBreakdown && stats.elementBreakdown.length > 0
      ? [...stats.elementBreakdown].sort((a, b) => b.pct - a.pct)[0]
      : null;

  // Signature traits for the guessed sign (Action, Mindset, Social)
  const guessedProfile = effectiveProfiles[guessedSign] || [];
  const signatureBreakdown = QUESTIONS.filter((q) => q.targetSign === guessedSign).map((q) => {
    const userVal = answers[q.id];
    const expectedVal = guessedProfile[q.archetypeKey] === 1 ? 1 : 0;
    const matched = (userVal === 1 || userVal === 0) && userVal === expectedVal;
    const skipped = userVal !== 1 && userVal !== 0;
    const chosenText =
      userVal === 1 ? q.optionA : userVal === 0 ? q.optionB : 'No answer';
    return {
      id: q.id,
      traitType: q.traitType || 'Trait',
      title: q.title,
      chosenText,
      matched,
      skipped,
    };
  });

  const namePrefix = subjectName.trim() ? `${subjectName.trim()}, ` : '';
  const isExactHit = Boolean(
    actualSign && actualSign.toLowerCase() === guessedSign.toLowerCase()
  );

  return (
    <section
      id="results-explanation"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-14"
    >
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="space-y-1.5 border-b border-slate-800 pb-4">
          <p className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Results Explained</span>
          </p>
          <h2 className="text-2xl font-bold text-white">
            What Your Results Mean
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            A plain-language breakdown of how your answers shaped the guess and how it compares to chance.
          </p>
        </div>

        {!hasAnswers ? (
          <p className="text-sm text-slate-400 leading-relaxed">
            Once you answer questions in the quiz above, this section will explain why your top Zodiac sign led the rankings, how your three signature traits lined up, and how your result compares to random chance.
          </p>
        ) : (
          <div className="space-y-6">
            {/* Plain-language summary narrative */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950/70 border border-indigo-500/25 rounded-xl p-5 space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-bold">
                  Why {guessedMeta.symbol} {guessedSign} won
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {namePrefix}out of the{' '}
                  <span className="font-mono text-white">{stats.evaluated}</span> questions you answered,{' '}
                  <span className="font-mono font-bold text-emerald-400">
                    {topFit?.matches ?? stats.matches}
                  </span>{' '}
                  matched {guessedSign}&apos;s profile ({(topFit?.pct || 0).toFixed(0)}% alignment,{' '}
                  {(topFit?.likelihoodPct || 0).toFixed(0)}% relative likelihood).
                  {runnerUp && runnerUpMeta && (
                    <>
                      {' '}
                      Your closest runner-up was{' '}
                      <span className="text-white font-semibold">
                        {runnerUpMeta.symbol} {runnerUp.sign}
                      </span>{' '}
                      with{' '}
                      <span className="font-mono tabular-nums">{runnerUp.matches}</span> matches
                      {stats.isTie
                        ? ' — tied overall, with the tie broken by signature trait matches.'
                        : `, trailing by ${stats.traitLead} trait${stats.traitLead === 1 ? '' : 's'}.`}
                    </>
                  )}
                </p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
                  {leadingElement && getElementIcon(leadingElement.element)}
                  <span>
                    {actualSign && actualMeta
                      ? `Guess vs. ${actualMeta.symbol} ${actualSign}`
                      : `Element Lean: ${leadingElement?.element || guessedMeta.element}`}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {actualSign && actualMeta && actualRank && actualRanking ? (
                    isExactHit ? (
                      <>
                        Exact hit! The quiz picked your real sign ({actualMeta.symbol} {actualSign}) at{' '}
                        <span className="font-mono text-emerald-400 font-bold">#1 of 12</span>, matching{' '}
                        <span className="font-mono">{actualRanking.matches}/{actualRanking.evaluated}</span> traits ({actualRanking.pct.toFixed(0)}%).
                      </>
                    ) : (
                      <>
                        Your actual sign ({actualMeta.symbol} {actualSign}) finished{' '}
                        <span className="font-mono text-white font-bold">#{actualRank} of 12</span>, matching{' '}
                        <span className="font-mono">{actualRanking.matches}/{actualRanking.evaluated}</span> traits ({actualRanking.pct.toFixed(0)}%) compared to{' '}
                        <span className="font-mono">{topFit?.matches}/{topFit?.evaluated}</span> for {guessedSign}.
                        {actualRank <= 3 ? ' That still placed in the top 3.' : ''}
                      </>
                    )
                  ) : (
                    <>
                      Your answers leaned most toward{' '}
                      <span className="text-white font-semibold">
                        {leadingElement?.element || guessedMeta.element}
                      </span>{' '}
                      signs ({leadingElement ? `${leadingElement.pct.toFixed(0)}%` : '—'} combined share).
                      Submit your name and actual sign to see whether the guess nailed your real sign.
                    </>
                  )}
                </p>
                {!actualSign && onOpenSubmitModal && (
                  <button
                    type="button"
                    onClick={onOpenSubmitModal}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200 underline underline-offset-4 cursor-pointer"
                  >
                    Submit name &amp; actual sign
                  </button>
                )}
              </div>
            </div>

            {/* Guessed sign's 3 signature traits */}
            {signatureBreakdown.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  How you answered {guessedSign}&apos;s 3 signature questions
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {signatureBreakdown.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3.5 space-y-1.5 text-xs ${
                        item.skipped
                          ? 'bg-blue-950/30 border-blue-500/40'
                          : item.matched
                          ? 'bg-emerald-950/30 border-emerald-500/40'
                          : 'bg-rose-950/30 border-rose-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-slate-300 font-bold">
                          Q{String(item.id).padStart(2, '0')} · {item.traitType}
                        </span>
                        {item.skipped ? (
                          <span className="text-blue-300">No ans</span>
                        ) : item.matched ? (
                          <span className="text-emerald-300 inline-flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" /> Match
                          </span>
                        ) : (
                          <span className="text-rose-300 inline-flex items-center gap-0.5">
                            <XCircle className="w-3 h-3" /> Differ
                          </span>
                        )}
                      </div>
                      <div className="font-semibold text-white leading-snug">{item.title}</div>
                      <div className="text-slate-300 leading-snug">{item.chosenText}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Honest baseline note */}
            <p className="text-xs text-slate-400 leading-relaxed pt-3 border-t border-slate-800">
              How to read the score: all {QUESTIONS.length} questions carry equal weight across all 12 signs, so every sign has a 17–18 Option A balance. By random chance alone, any single sign matches about 50% of traits, an exact #1 guess hits 8.3% of the time (1 in 12), and the top 3 hits 25% of the time (3 in 12). High match percentages on the top guess are natural when picking the best fit out of 12 signs — comparing against your actual sign over multiple people is the fairest test of real accuracy.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
