import React, { useMemo, useState } from 'react';
import { Trash2, Flame, Mountain, Wind, Droplets } from 'lucide-react';
import { AccuracyEntry } from '../types';
import { ZODIAC_META } from '../data/zodiacData';

interface AccuracyScoreboardProps {
  entries: AccuracyEntry[];
  onClearLocal: () => void;
}

const ELEMENTS: Array<{
  key: 'Fire' | 'Earth' | 'Air' | 'Water';
  accent: string;
  barColor: string;
}> = [
  { key: 'Fire', accent: 'text-rose-400', barColor: 'bg-rose-400' },
  { key: 'Earth', accent: 'text-emerald-400', barColor: 'bg-emerald-400' },
  { key: 'Air', accent: 'text-sky-400', barColor: 'bg-sky-400' },
  { key: 'Water', accent: 'text-cyan-400', barColor: 'bg-cyan-400' },
];

const renderElementIcon = (el: 'Fire' | 'Earth' | 'Air' | 'Water') => {
  switch (el) {
    case 'Fire':
      return <Flame className="w-3.5 h-3.5 text-rose-400" />;
    case 'Earth':
      return <Mountain className="w-3.5 h-3.5 text-emerald-400" />;
    case 'Air':
      return <Wind className="w-3.5 h-3.5 text-sky-400" />;
    case 'Water':
      return <Droplets className="w-3.5 h-3.5 text-cyan-400" />;
  }
};

export const AccuracyScoreboard: React.FC<AccuracyScoreboardProps> = ({
  entries,
  onClearLocal,
}) => {
  const [elementFilter, setElementFilter] = useState<'All' | 'Fire' | 'Earth' | 'Air' | 'Water'>('All');

  const total = entries.length;
  const exactHits = entries.filter((e) => e.isExactHit).length;
  const topThreeHits = entries.filter((e) => e.isTopThree).length;
  const exactPct = total > 0 ? (exactHits / total) * 100 : 0;
  const topThreePct = total > 0 ? (topThreeHits / total) * 100 : 0;
  const avgRank =
    total > 0 ? entries.reduce((sum, e) => sum + e.actualRank, 0) / total : 0;
  const hasLocal = entries.some((e) => e.source === 'local');

  const elementStats = useMemo(() => {
    return ELEMENTS.map(({ key, accent, barColor }) => {
      const subset = entries.filter((e) => ZODIAC_META[e.actualSign]?.element === key);
      const count = subset.length;
      const exact = subset.filter((e) => e.isExactHit).length;
      const top3 = subset.filter((e) => e.isTopThree).length;
      return {
        element: key,
        accent,
        barColor,
        count,
        exact,
        top3,
        exactPct: count > 0 ? (exact / count) * 100 : 0,
        top3Pct: count > 0 ? (top3 / count) * 100 : 0,
      };
    });
  }, [entries]);

  const visibleEntries = useMemo(() => {
    if (elementFilter === 'All') return entries;
    return entries.filter((e) => ZODIAC_META[e.actualSign]?.element === elementFilter);
  }, [entries, elementFilter]);

  return (
    <section
      id="scoreboard"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold">
              Guess vs Reality
            </p>
            <h2 className="text-2xl font-bold text-white">
              Accuracy Scoreboard
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              Tracks how often guesses match real birthdays compared against random chance (8.3% exact, 25.0% top three).
            </p>
          </div>

          {hasLocal && (
            <button
              type="button"
              onClick={onClearLocal}
              className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear local log</span>
            </button>
          )}
        </div>

        {/* 4-Card KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
            <div className="font-mono text-2xl font-bold text-white tabular-nums">
              {total}
            </div>
            <div className="text-xs text-slate-400 mt-1">Verified guesses</div>
          </div>

          <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-4 text-center">
            <div className="font-mono text-2xl font-bold text-indigo-300 tabular-nums">
              {total > 0 ? `${exactPct.toFixed(0)}%` : '—'}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Exact #1 hits {total > 0 ? `(${exactHits}/${total})` : '· 8% chance'}
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
            <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
              {total > 0 ? `${topThreePct.toFixed(0)}%` : '—'}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              In top 3 {total > 0 ? `(${topThreeHits}/${total})` : '· 25% chance'}
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
            <div className="font-mono text-2xl font-bold text-purple-300 tabular-nums">
              {total > 0 ? `#${avgRank.toFixed(1)}` : '—'}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Avg. real sign rank {total > 0 ? 'of 12' : '· #6.5 chance'}
            </div>
          </div>
        </div>

        {/* Per-Element Accuracy Breakdown */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span>Accuracy by real-sign element</span>
            <span>Exact #1 · Top 3</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {elementStats.map((es) => (
              <div
                key={es.element}
                className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
                    {renderElementIcon(es.element)}
                    <span>{es.element}</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    n={es.count}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${es.barColor} transition-all duration-300`}
                    style={{ width: `${es.count > 0 ? Math.max(4, es.top3Pct) : 0}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className={es.accent}>
                    {es.count > 0 ? `${es.exactPct.toFixed(0)}% #1` : '—'}
                  </span>
                  <span className="text-slate-400">
                    {es.count > 0 ? `${es.top3Pct.toFixed(0)}% top 3` : 'No data'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* History Table */}
        {total === 0 ? (
          <div className="py-8 text-center space-y-1.5">
            <p className="text-sm font-semibold text-slate-300">
              No verified comparisons yet.
            </p>
            <p className="text-xs text-slate-500">
              Finish the quiz and enter a birthday on the reveal screen to log the first entry.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Element Filter Bar */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(['All', 'Fire', 'Earth', 'Air', 'Water'] as const).map((el) => (
                <button
                  key={el}
                  type="button"
                  onClick={() => setElementFilter(el)}
                  className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                    elementFilter === el
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {el}
                </button>
              ))}
            </div>

            {visibleEntries.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No verified entries for {elementFilter} signs yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-slate-400">
                      <th className="py-2.5 pr-4 font-semibold">Person</th>
                      <th className="py-2.5 px-4 font-semibold">Guessed</th>
                      <th className="py-2.5 px-4 font-semibold">Actual</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Rank</th>
                      <th className="py-2.5 pl-4 font-semibold text-right">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {visibleEntries.slice(0, 12).map((e) => {
                      const gMeta = ZODIAC_META[e.guessedSign];
                      const aMeta = ZODIAC_META[e.actualSign];
                      return (
                        <tr key={e.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 pr-4 text-slate-200 max-w-[180px] truncate">
                            {e.subjectLabel}
                          </td>
                          <td className="py-3 px-4 text-white font-medium">
                            {gMeta?.symbol} {e.guessedSign}
                          </td>
                          <td className="py-3 px-4 text-slate-400">
                            {aMeta?.symbol} {e.actualSign}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-400">
                            #{e.actualRank}
                          </td>
                          <td className="py-3 pl-4 text-right text-xs font-semibold">
                            {e.isExactHit ? (
                              <span className="text-emerald-400">Exact hit</span>
                            ) : e.isTopThree ? (
                              <span className="text-indigo-300">Top 3</span>
                            ) : (
                              <span className="text-slate-500">Missed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
