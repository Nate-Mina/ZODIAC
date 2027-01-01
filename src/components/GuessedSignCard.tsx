import React from 'react';
import {
  Sparkles,
  Trophy,
  CheckCircle2,
  Calendar,
  Compass,
  ArrowRight,
  Flame,
  Droplets,
  Wind,
  Mountain,
} from 'lucide-react';
import { ZODIAC_META, ZodiacSignMeta } from '../data/zodiacData';
import { SignRanking } from '../types';

interface GuessedSignCardProps {
  guessedSign: string | null;
  actualSign: string | null;
  answeredCount: number;
  totalQuestions: number;
  rankings: SignRanking[];
  isLocked: boolean;
}

export const GuessedSignCard: React.FC<GuessedSignCardProps> = ({
  guessedSign,
  actualSign,
  answeredCount,
  totalQuestions,
  rankings,
  isLocked,
}) => {
  const guessedMeta: ZodiacSignMeta | null = guessedSign ? ZODIAC_META[guessedSign] : null;
  const actualMeta: ZodiacSignMeta | null = actualSign ? ZODIAC_META[actualSign] : null;

  const topFit = rankings[0];
  const isMatch = actualSign && guessedSign && actualSign.toLowerCase() === guessedSign.toLowerCase();

  const getElementIcon = (element: string) => {
    switch (element) {
      case 'Fire':
        return <Flame className="w-3.5 h-3.5 text-rose-400" />;
      case 'Water':
        return <Droplets className="w-3.5 h-3.5 text-blue-400" />;
      case 'Air':
        return <Wind className="w-3.5 h-3.5 text-sky-400" />;
      case 'Earth':
        return <Mountain className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-indigo-400" />;
    }
  };

  if (answeredCount === 0) {
    return (
      <div className="bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-slate-900 border border-indigo-500/30 rounded-2xl p-5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 flex items-center justify-center flex-shrink-0 shadow-inner">
            <Sparkles className="w-6 h-6 animate-pulse text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white">
                Personality-to-Zodiac Guesser Active
              </h3>
              <span className="text-[10px] font-mono uppercase bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
                No Birthday Needed
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Start answering the 25 behavioral questions below. As you answer, the system analyzes your archetype and guesses which Zodiac sign you are!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-end text-[11px] font-mono text-slate-400">
          <span className="text-indigo-300">12 Archetypes</span>
          <span>•</span>
          <span>Double-blind</span>
          <span>•</span>
          <span>Instant Prediction</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-indigo-950/90 via-slate-900 to-purple-950/80 border border-indigo-500/40 rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-4">
      {/* Glow highlight */}
      <div className="absolute -right-12 -top-12 w-44 h-44 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-500/20 pb-4">
        <div className="flex items-center gap-3.5">
          {/* Symbol Avatar */}
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center text-3xl font-bold shadow-lg shadow-indigo-500/30 flex-shrink-0">
            {guessedMeta?.symbol || '🔮'}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider bg-indigo-900/60 border border-indigo-400/40 text-indigo-200 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-300" />
                Guessed Zodiac Sign
              </span>
              {isLocked && (
                <span className="text-[10px] font-mono uppercase bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-bold">
                  Final Assessment
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-2 mt-1">
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {guessedSign}
              </h3>
              {guessedMeta && (
                <span className="text-xs font-medium text-slate-300 flex items-center gap-1">
                  {getElementIcon(guessedMeta.element)}
                  <span>{guessedMeta.element} Element</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-400">Ruler: {guessedMeta.ruler}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Fit Score Badge */}
        <div className="flex items-center gap-3 self-start sm:self-auto bg-slate-950/70 border border-indigo-500/30 px-4 py-2.5 rounded-xl">
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-300">
              Trait Alignment
            </div>
            <div className="text-xl font-black text-emerald-400 font-mono">
              {topFit ? `${topFit.pct.toFixed(1)}%` : '--%'}
            </div>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div className="text-left font-mono">
            <div className="text-[10px] text-slate-400">Evaluated</div>
            <div className="text-xs font-bold text-slate-200">
              {answeredCount}/{totalQuestions} Qs
            </div>
          </div>
        </div>
      </div>

      {/* Top 3 Contenders */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="text-slate-400 font-mono text-[11px]">Top Archetype Predictions:</span>
          <div className="flex flex-wrap items-center gap-1.5 font-mono">
            {rankings.slice(0, 3).map((r, idx) => (
              <span
                key={r.sign}
                className={`px-2.5 py-1 rounded-lg border text-[11px] flex items-center gap-1 ${
                  idx === 0
                    ? 'bg-indigo-950 border-indigo-500/50 text-indigo-200 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <span>#{idx + 1}</span>
                <span className="text-white">{r.sign}</span>
                <span className={idx === 0 ? 'text-emerald-400' : 'text-slate-400'}>
                  ({r.pct.toFixed(0)}%)
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Mode Status Note */}
        {!actualSign ? (
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Pure Guess Mode (No birthday required)</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">Actual Sun Sign:</span>
            <span className="font-bold text-white px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
              {actualSign}
            </span>
            {isMatch ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/50 text-emerald-300 font-bold flex items-center gap-1 text-[11px]">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                Exact Guess Match!
              </span>
            ) : (
              <span className="text-[11px] text-indigo-300">
                (Rank #{rankings.findIndex((r) => r.sign === actualSign) + 1} in fit)
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
