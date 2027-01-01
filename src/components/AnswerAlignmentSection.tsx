import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Calendar,
} from 'lucide-react';
import { QUESTIONS, ZODIAC_META } from '../data/zodiacData';
import { AnswerValue, StatisticalResult } from '../types';

interface AnswerAlignmentSectionProps {
  stats: StatisticalResult;
  answers: Record<number, AnswerValue>;
  birthDate: string;
  onCheckBirthday: (dateStr: string) => void;
  effectiveProfiles: Record<string, number[]>;
}

type AlignmentFilter = 'all' | 'aligned' | 'mismatched' | 'skipped';

interface AlignmentRow {
  id: number;
  title: string;
  userAnswer: AnswerValue | undefined;
  expectedValue: 1 | 0;
  userLabel: string;
  expectedLabel: string;
  status: 'aligned' | 'mismatched' | 'skipped';
}

export const AnswerAlignmentSection: React.FC<AnswerAlignmentSectionProps> = ({
  stats,
  answers,
  birthDate,
  onCheckBirthday,
  effectiveProfiles,
}) => {
  const [filter, setFilter] = useState<AlignmentFilter>('all');
  const [birthdayDraft, setBirthdayDraft] = useState<string>(birthDate);

  const comparisonSign = stats.actualSign || stats.guessedSign;
  const isComparingActual = Boolean(stats.actualSign);
  const compMeta = ZODIAC_META[comparisonSign] || ZODIAC_META.Aries;
  const profileVector = effectiveProfiles[comparisonSign] || [];

  const rows = useMemo<AlignmentRow[]>(() => {
    return QUESTIONS.map((q) => {
      const userAnswer = answers[q.id];
      const expectedValue: 1 | 0 = profileVector[q.archetypeKey] === 1 ? 1 : 0;
      const expectedLabel = expectedValue === 1 ? `A: ${q.optionA}` : `B: ${q.optionB}`;

      if (userAnswer === 1 || userAnswer === 0) {
        const userLabel = userAnswer === 1 ? `A: ${q.optionA}` : `B: ${q.optionB}`;
        const status = userAnswer === expectedValue ? 'aligned' : 'mismatched';
        return {
          id: q.id,
          title: q.title,
          userAnswer,
          expectedValue,
          userLabel,
          expectedLabel,
          status,
        };
      }

      return {
        id: q.id,
        title: q.title,
        userAnswer,
        expectedValue,
        userLabel: userAnswer === 'not_sure' ? 'Skipped (Not sure)' : 'Not answered',
        expectedLabel,
        status: 'skipped',
      };
    });
  }, [answers, profileVector]);

  const counts = useMemo(() => {
    let aligned = 0;
    let mismatched = 0;
    let skipped = 0;
    for (const r of rows) {
      if (r.status === 'aligned') aligned++;
      else if (r.status === 'mismatched') mismatched++;
      else skipped++;
    }
    return { aligned, mismatched, skipped, total: rows.length };
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (filter === 'all') return rows;
    return rows.filter((r) => r.status === filter);
  }, [rows, filter]);

  const handleBirthdaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (birthdayDraft) {
      onCheckBirthday(birthdayDraft);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold">
            Question-by-Question Breakdown
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            {isComparingActual ? (
              <>
                Alignment with Your Actual Sign ({compMeta.symbol} {comparisonSign})
              </>
            ) : (
              <>
                Alignment with Guessed Sign ({compMeta.symbol} {comparisonSign})
              </>
            )}
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">
            {isComparingActual ? (
              <>
                <span className="text-emerald-400 font-semibold font-mono tabular-nums">
                  {counts.aligned}
                </span>{' '}
                aligned,{' '}
                <span className="text-rose-400 font-semibold font-mono tabular-nums">
                  {counts.mismatched}
                </span>{' '}
                did not align, and{' '}
                <span className="text-slate-300 font-mono tabular-nums">{counts.skipped}</span>{' '}
                skipped across {counts.total} questions.
              </>
            ) : (
              <>
                No birthday entered yet, so choices are compared against your top guess ({comparisonSign}). Enter your birthday to compare against your actual sign.
              </>
            )}
          </p>
        </div>

        {/* Summary Metric Chips (plain typography + hairline) */}
        <div className="flex items-center gap-5 shrink-0 font-mono tabular-nums text-xs">
          <div>
            <div className="text-xl font-bold text-emerald-400">{counts.aligned}</div>
            <div className="text-slate-400">Aligned</div>
          </div>
          <div className="h-7 w-px bg-slate-800" aria-hidden="true" />
          <div>
            <div className="text-xl font-bold text-rose-400">{counts.mismatched}</div>
            <div className="text-slate-400">Didn&apos;t align</div>
          </div>
          <div className="h-7 w-px bg-slate-800" aria-hidden="true" />
          <div>
            <div className="text-xl font-bold text-slate-300">{counts.skipped}</div>
            <div className="text-slate-400">Skipped</div>
          </div>
        </div>
      </div>

      {/* Inline Birthday Prompt when blank */}
      {!isComparingActual && (
        <form
          onSubmit={handleBirthdaySubmit}
          className="bg-slate-950/70 border border-indigo-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <span className="text-xs sm:text-sm text-slate-300">
            Want to see which answers matched your real Zodiac sign?
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
              <input
                type="date"
                value={birthdayDraft}
                onChange={(e) => setBirthdayDraft(e.target.value)}
                aria-label="Birthday for alignment comparison"
                className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-slate-100 [color-scheme:dark] focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={!birthdayDraft}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            >
              Compare Actual Sign
            </button>
          </div>
        </form>
      )}

      {/* Filter Segmented Controls */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3" role="tablist" aria-label="Filter answer alignment">
        {([
          { key: 'all', label: `All (${counts.total})` },
          { key: 'aligned', label: `Aligned (${counts.aligned})` },
          { key: 'mismatched', label: `Didn't align (${counts.mismatched})` },
          { key: 'skipped', label: `Skipped (${counts.skipped})` },
        ] as const).map((tab) => {
          const isActive = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-950/70 text-slate-400 border border-slate-800 hover:text-slate-100 hover:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Alignment Rows */}
      <div className="max-h-[460px] overflow-y-auto pr-1 divide-y divide-slate-800/80">
        {filteredRows.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            No questions match this filter.
          </p>
        ) : (
          filteredRows.map((row) => (
            <div
              key={row.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-slate-500 font-bold tabular-nums w-7 shrink-0 pt-0.5">
                    Q{String(row.id).padStart(2, '0')}
                  </span>
                  <div className="text-sm font-semibold text-slate-100 leading-snug">
                    {row.title}
                  </div>
                </div>

                <div className="pl-9 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 text-xs">
                  <div className="text-slate-300">
                    <span className="text-slate-500 font-mono uppercase tracking-wider mr-1.5">
                      You:
                    </span>
                    <span className={row.status === 'skipped' ? 'text-slate-400 italic' : 'text-slate-200'}>
                      {row.userLabel}
                    </span>
                  </div>
                  <div className="text-slate-300">
                    <span className="text-slate-500 font-mono uppercase tracking-wider mr-1.5">
                      {comparisonSign}:
                    </span>
                    <span className="text-indigo-200">{row.expectedLabel}</span>
                  </div>
                </div>
              </div>

              <div className="pl-9 sm:pl-0 shrink-0 flex items-center gap-1.5 text-xs font-semibold sm:pt-0.5">
                {row.status === 'aligned' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Aligned</span>
                  </>
                ) : row.status === 'mismatched' ? (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span className="text-rose-400">Didn&apos;t align</span>
                  </>
                ) : (
                  <>
                    <MinusCircle className="w-4 h-4 text-slate-500" />
                    <span className="text-slate-400">Skipped</span>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
