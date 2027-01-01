import React from 'react';
import { ChevronDown, ChevronUp, TrendingUp, Flame, Mountain, Wind, Droplets } from 'lucide-react';
import { StatisticalResult } from '../types';
import { QUESTIONS, ZODIAC_META } from '../data/zodiacData';

interface StatisticalAnalysisSectionProps {
  stats: StatisticalResult | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
  answeredCount: number;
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
      return null;
  }
};

export const StatisticalAnalysisSection: React.FC<StatisticalAnalysisSectionProps> = ({
  stats,
  isExpanded,
  onToggleExpand,
  answeredCount,
}) => {
  const isSignificant = stats ? stats.pValue < 0.05 && stats.evaluated >= 5 : false;
  const netAdjusted = stats ? stats.netAdjusted : 0;

  return (
    <section
      id="statistics"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"
    >
      <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl">
        {/* Collapsible Header */}
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="w-full flex items-center justify-between gap-4 text-left group cursor-pointer"
        >
          <div className="space-y-1">
            <p className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Optional Breakdown</span>
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-white group-hover:text-indigo-300 transition-colors">
              Full Rankings &amp; Statistical Signal
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              See how all 12 signs compare, plus chance-adjusted match rate and exact binomial p-value.
            </p>
          </div>

          <span className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 shrink-0">
            <span>{isExpanded ? 'Hide' : 'Explore'}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {isExpanded && (
          <div className="mt-8 pt-6 border-t border-slate-800 space-y-8 animate-question-enter">
            {!stats || answeredCount === 0 ? (
              <p className="text-sm text-slate-400 py-2">
                Answer a few quiz questions above to populate the statistical breakdown.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
                    <div className="font-mono text-2xl font-bold text-white tabular-nums">
                      {stats.observedPct.toFixed(1)}%
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Observed match ({stats.matches}/{stats.evaluated})
                    </div>
                  </div>

                  <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-4 text-center">
                    <div
                      className={`font-mono text-2xl font-bold tabular-nums ${
                        netAdjusted >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {netAdjusted >= 0 ? '+' : ''}
                      {netAdjusted.toFixed(1)}%
                    </div>
                    <div className="text-xs text-indigo-300/80 mt-1">
                      Net signal vs 50% chance
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
                    <div className="font-mono text-2xl font-bold text-indigo-300 tabular-nums">
                      {stats.pValue < 0.0001 ? '<0.0001' : stats.pValue.toFixed(4)}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Exact binomial p-value
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
                    <div className="font-mono text-2xl font-bold text-purple-300 tabular-nums">
                      #{stats.subjectRank} / 12
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {stats.actualSign
                        ? `Rank of ${stats.actualSign}`
                        : `Top: ${stats.guessedSign}`}
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                  {stats.actualSign ? (
                    <>
                      Against <span className="font-semibold text-white">{stats.actualSign}</span>, you matched{' '}
                      <span className="font-mono tabular-nums text-white">
                        {stats.matches} of {stats.evaluated}
                      </span>{' '}
                      traits ({stats.observedPct.toFixed(1)}%).{' '}
                      {isSignificant
                        ? 'That result clears the standard p < 0.05 threshold above random guessing.'
                        : 'With this sample, the match sits within the range expected from chance variation.'}
                    </>
                  ) : (
                    <>
                      No birthday entered — your top match is{' '}
                      <span className="font-semibold text-white">{stats.guessedSign}</span> at{' '}
                      <span className="font-mono tabular-nums text-white">
                        {stats.observedPct.toFixed(1)}%
                      </span>
                      . Remember that picking the highest-fitting of 12 signs inflates raw match %, so verifying against real birthdays in the Scoreboard above is the fairest test.
                    </>
                  )}
                </p>

                {/* Element Distribution Breakdown Chart (Fire, Earth, Air, Water) */}
                {stats.elementBreakdown && stats.elementBreakdown.length > 0 && (() => {
                  const totalShare = stats.elementBreakdown.reduce((s, e) => s + e.pct, 0) || 100;
                  const leading = [...stats.elementBreakdown].sort((a, b) => b.pct - a.pct)[0];
                  const radius = 56;
                  const circumference = 2 * Math.PI * radius;
                  let cumulative = 0;

                  return (
                    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-400 font-bold">
                            Element Distribution
                          </div>
                          <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                            Fire, Earth, Air &amp; Water Share
                          </h3>
                        </div>
                        <span className="text-xs text-slate-400">
                          Leading:{' '}
                          <span className="font-bold text-white">{leading.element}</span>{' '}
                          <span className="font-mono tabular-nums text-indigo-300">
                            ({leading.pct.toFixed(1)}%)
                          </span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        {/* Inline SVG Donut Chart */}
                        <div className="md:col-span-4 flex items-center justify-center">
                          <div className="relative w-40 h-40">
                            <svg
                              viewBox="0 0 144 144"
                              className="w-full h-full -rotate-90"
                              role="img"
                              aria-label="Element distribution chart showing Fire, Earth, Air, and Water shares"
                            >
                              <circle
                                cx="72"
                                cy="72"
                                r={radius}
                                fill="none"
                                stroke="#1e293b"
                                strokeWidth="18"
                              />
                              {stats.elementBreakdown.map((item) => {
                                const fraction = item.pct / totalShare;
                                const dash = fraction * circumference;
                                const offset = -cumulative * circumference;
                                cumulative += fraction;
                                return (
                                  <circle
                                    key={item.element}
                                    cx="72"
                                    cy="72"
                                    r={radius}
                                    fill="none"
                                    stroke={item.colorHex}
                                    strokeWidth="18"
                                    strokeDasharray={`${dash} ${circumference}`}
                                    strokeDashoffset={offset}
                                    className="transition-all duration-300"
                                  />
                                );
                              })}
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                                {leading.element}
                              </span>
                              <span className="text-xl font-black font-mono tabular-nums text-white leading-tight">
                                {leading.pct.toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Horizontal Breakdown Bars */}
                        <div className="md:col-span-8 space-y-3.5">
                          {stats.elementBreakdown.map((item) => (
                            <div key={item.element} className="space-y-1.5">
                              <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                                <div className="flex items-center gap-2 min-w-0">
                                  {getElementIcon(item.element)}
                                  <span className="font-bold text-slate-100">{item.element}</span>
                                  <span className="text-[11px] text-slate-500 truncate hidden sm:inline">
                                    {item.signs.join(', ')}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums text-xs">
                                  <span className="text-slate-400 hidden sm:inline">
                                    avg {item.avgMatchPct.toFixed(0)}% match
                                  </span>
                                  <span
                                    className="font-bold w-12 text-right"
                                    style={{ color: item.colorHex }}
                                  >
                                    {item.pct.toFixed(1)}%
                                  </span>
                                </div>
                              </div>
                              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${Math.min(100, Math.max(2, item.pct))}%`,
                                    backgroundColor: item.colorHex,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Complete 12-Sign Ranking List */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400 pb-2 px-1">
                    <span>All 12 Zodiac Signs Ranked</span>
                    <span className="flex items-center gap-4 pr-1">
                      <span className="hidden md:inline w-12 text-right">Traits</span>
                      <span className="w-12 text-right">Likely</span>
                      <span className="w-11 text-right">Match</span>
                    </span>
                  </div>
                  {stats.rankings.map((r, idx) => {
                    const meta = ZODIAC_META[r.sign];
                    const isGuessed = r.sign === stats.guessedSign;
                    const isActual = Boolean(stats.actualSign && r.sign === stats.actualSign);
                    const isHighlighted = isGuessed || isActual;
                    return (
                      <div
                        key={r.sign}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs sm:text-sm transition ${
                          isHighlighted
                            ? 'bg-indigo-950/70 border-indigo-500/50 text-white'
                            : 'bg-slate-950/60 border-slate-800/80 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`w-6 text-center font-mono font-bold tabular-nums ${idx === 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                            #{idx + 1}
                          </span>
                          <span className="font-semibold truncate">
                            {meta?.symbol} {r.sign}
                          </span>
                          {isGuessed && (
                            <span className="text-xs text-purple-300 font-medium">· Guessed</span>
                          )}
                          {isActual && (
                            <span className="text-xs text-emerald-400 font-medium">· Real sign</span>
                          )}
                        </div>

                        <div className="flex items-center gap-4 shrink-0 font-mono">
                          <div className="w-24 sm:w-36 bg-slate-800 h-2 rounded-full overflow-hidden hidden sm:block">
                            <div
                              className={`h-full rounded-full ${
                                isHighlighted
                                  ? 'bg-gradient-to-r from-indigo-500 to-purple-400'
                                  : 'bg-slate-600'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(2, r.likelihoodPct))}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-400 hidden md:inline w-12 text-right tabular-nums">
                            {r.matches}/{r.evaluated}
                          </span>
                          <span className={`text-right w-12 text-xs font-bold tabular-nums ${idx === 0 ? 'text-emerald-400' : 'text-indigo-300'}`}>
                            {r.likelihoodPct.toFixed(1)}%
                          </span>
                          <span className="text-right w-11 text-xs font-semibold text-slate-300 tabular-nums">
                            {r.pct.toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 leading-relaxed max-w-2xl">
                  How balancing works: There are {QUESTIONS.length} questions — 12 signs with 3 trait types each (Action, Mindset, Social). Option A and Option B are balanced so every default Zodiac sign contains 17–18 Option A traits (47.2%–50.0%), eliminating left-choice or right-choice bias. Each pair of signs differs on at least 5 traits, ensuring every sign can uniquely reach a 100% match. Likelihood shares use a normalized distribution summing to 100% across all 12 signs (and across Fire, Earth, Air, and Water above).
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
