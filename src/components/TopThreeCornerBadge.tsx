import React from 'react';
import { ZODIAC_META } from '../data/zodiacData';
import { SignRanking } from '../types';

interface TopThreeCornerBadgeProps {
  rankings: SignRanking[];
  answeredCount: number;
  onClick?: () => void;
}

export const TopThreeCornerBadge: React.FC<TopThreeCornerBadgeProps> = ({
  rankings,
  answeredCount,
  onClick,
}) => {
  const topThree = rankings.slice(0, 3);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Top three guessed Zodiac signs"
      title="Top three guessed signs"
      className="fixed top-[4.5rem] right-2.5 sm:right-4 z-30 w-28 h-28 sm:w-32 sm:h-32 aspect-square rounded-2xl bg-slate-950/90 hover:bg-slate-900/95 backdrop-blur-md border border-indigo-500/45 hover:border-indigo-400/80 shadow-2xl shadow-indigo-950/60 p-2.5 sm:p-3 flex flex-col justify-between text-left transition-all cursor-pointer"
    >
      <div className="flex items-center justify-between gap-1 border-b border-indigo-500/25 pb-1">
        <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-300 leading-none">
          Top 3
        </span>
        <span className="text-[9px] font-mono tabular-nums text-slate-400 leading-none">
          {answeredCount > 0 ? 'Live' : 'Even'}
        </span>
      </div>

      <div className="flex flex-col justify-center gap-1 sm:gap-1.5 flex-1 pt-0.5">
        {topThree.map((item, idx) => {
          const meta = ZODIAC_META[item.sign];
          const isLeader = answeredCount > 0 && idx === 0;
          return (
            <div
              key={item.sign}
              className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] leading-none min-w-0"
            >
              <span
                className={`flex items-center gap-1 min-w-0 truncate ${
                  isLeader ? 'text-white font-bold' : 'text-slate-300 font-medium'
                }`}
              >
                <span className={`shrink-0 ${meta?.color || 'text-indigo-300'}`}>
                  {meta?.symbol || '•'}
                </span>
                <span className="truncate">{item.sign}</span>
              </span>
              <span
                className={`font-mono tabular-nums shrink-0 text-[9px] sm:text-[10px] ${
                  isLeader ? 'text-emerald-400 font-bold' : 'text-slate-400'
                }`}
              >
                {item.likelihoodPct.toFixed(0)}%
              </span>
            </div>
          );
        })}
      </div>
    </button>
  );
};
