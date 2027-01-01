import React, { useMemo, useState } from 'react';
import { Check, X, Minus, Calendar, ArrowRight } from 'lucide-react';
import { QUESTIONS, ZODIAC_META } from '../data/zodiacData';
import { AnswerValue, StatisticalResult } from '../types';

interface AnswersGridProps {
  stats: StatisticalResult;
  answers: Record<number, AnswerValue>;
  effectiveProfiles: Record<string, number[]>;
  birthDate: string;
  onCheckBirthday: (dateStr: string) => void;
  onSelectAnswer?: (questionId: number, val: AnswerValue) => void;
}

const ELEMENT_ORDER: Array<'Fire' | 'Earth' | 'Air' | 'Water'> = ['Fire', 'Earth', 'Air', 'Water'];

export const AnswersGrid: React.FC<AnswersGridProps> = ({
  stats,
  answers,
  effectiveProfiles,
  birthDate,
  onCheckBirthday,
  onSelectAnswer,
}) => {
  const [birthdayDraft, setBirthdayDraft] = useState<string>(birthDate);

  const isComparingActual = Boolean(stats.actualSign);
  const comparisonSign = stats.actualSign || stats.guessedSign;
  const compMeta = ZODIAC_META[comparisonSign] || ZODIAC_META.Aries;
  const profileVector = effectiveProfiles[comparisonSign] || [];

  // Order signs by current overall ranking so the closest contenders appear first in each row
  const orderedSigns = useMemo(() => {
    const ranked = stats.rankings.map((r) => r.sign);
    return ranked.length > 0 ? ranked : Object.keys(effectiveProfiles);
  }, [stats.rankings, effectiveProfiles]);

  const rows = useMemo(() => {
    return QUESTIONS.map((q) => {
      const userAnswer = answers[q.id];
      const expectedValue: 1 | 0 = profileVector[q.archetypeKey] === 1 ? 1 : 0;
      const isNoAnswer = userAnswer !== 1 && userAnswer !== 0;
      const isAgreement = !isNoAnswer && userAnswer === expectedValue;
      const choiceCode = userAnswer === 1 ? 'A' : userAnswer === 0 ? 'B' : '—';
      const userText =
        userAnswer === 1
          ? q.optionA
          : userAnswer === 0
          ? q.optionB
          : 'No answer';

      // Which signs this chosen answer moves the guess toward
      const movedTowardSigns: string[] = [];
      let topElement: string | null = null;

      if (!isNoAnswer) {
        const elementCounts: Record<string, number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
        for (const sign of orderedSigns) {
          const vec = effectiveProfiles[sign];
          if (vec && vec[q.archetypeKey] === userAnswer) {
            movedTowardSigns.push(sign);
            const el = ZODIAC_META[sign]?.element;
            if (el) elementCounts[el] = (elementCounts[el] || 0) + 1;
          }
        }
        const sortedEls = ELEMENT_ORDER.map((el) => ({ el, count: elementCounts[el] || 0 })).sort(
          (a, b) => b.count - a.count
        );
        if (sortedEls[0].count > sortedEls[1].count && sortedEls[0].count >= 2) {
          topElement = sortedEls[0].el;
        }
      }

      return {
        id: q.id,
        title: q.title,
        optionA: q.optionA,
        optionB: q.optionB,
        targetSign: q.targetSign,
        traitType: q.traitType,
        userAnswer,
        choiceCode,
        userText,
        isNoAnswer,
        isAgreement,
        movedTowardSigns,
        topElement,
      };
    });
  }, [answers, profileVector, orderedSigns, effectiveProfiles]);

  const counts = useMemo(() => {
    let agreed = 0;
    let disagreed = 0;
    let noAnswer = 0;
    for (const r of rows) {
      if (r.isNoAnswer) noAnswer++;
      else if (r.isAgreement) agreed++;
      else disagreed++;
    }
    return { agreed, disagreed, noAnswer };
  }, [rows]);

  const handleBirthdaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (birthdayDraft) {
      onCheckBirthday(birthdayDraft);
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="space-y-0.5">
          <h3 className="text-base sm:text-lg font-bold text-white">
            All {QUESTIONS.length} Answers
            <span className="text-slate-400 font-medium text-xs sm:text-sm ml-2">
              vs. {compMeta.symbol} {comparisonSign} ({isComparingActual ? 'Actual Sign' : 'Current Guess'})
            </span>
          </h3>
          <p className="text-xs text-slate-400">
            <span className="text-emerald-400 font-semibold">Green</span> agrees,{' '}
            <span className="text-rose-400 font-semibold">red</span> disagrees, and{' '}
            <span className="text-blue-400 font-semibold">blue</span> is no answer — tap{' '}
            <span className="font-mono text-slate-200">A / B / —</span> on any row to edit live.
          </p>
        </div>

        {/* Summary Counts */}
        <div className="flex items-center gap-4 shrink-0 text-xs font-mono tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/80 border border-emerald-400" />
            {counts.agreed} Agreed
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-300 font-semibold">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/80 border border-rose-400" />
            {counts.disagreed} Disagreed
          </span>
          <span className="inline-flex items-center gap-1.5 text-blue-300 font-semibold">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/80 border border-blue-400" />
            {counts.noAnswer} No Answer
          </span>
        </div>
      </div>

      {/* Inline Birthday Input when Actual Sign is not set yet */}
      {!isComparingActual && (
        <form
          onSubmit={handleBirthdaySubmit}
          className="bg-slate-950/70 border border-indigo-500/30 rounded-xl px-3.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        >
          <span className="text-xs text-slate-300">
            Enter a birthday to compare against the <strong className="text-white">actual sign</strong>:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 absolute left-2.5 top-1.5 text-slate-400 pointer-events-none" />
              <input
                type="date"
                value={birthdayDraft}
                onChange={(e) => setBirthdayDraft(e.target.value)}
                aria-label="Birthday to compare answers against actual sign"
                className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-2.5 py-1 text-xs font-mono text-slate-100 [color-scheme:dark] focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={!birthdayDraft}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            >
              Use Actual Sign
            </button>
          </div>
        </form>
      )}

      {/* Compact Color-Coded Editable List of All Answers */}
      <div
        className="grid grid-cols-1 lg:grid-cols-2 gap-1.5"
        role="list"
        aria-label={`Compact editable list of all ${QUESTIONS.length} quiz answers`}
      >
        {rows.map((row) => {
          const rowClasses = row.isNoAnswer
            ? 'bg-blue-950/40 border-blue-500/50 text-blue-50'
            : row.isAgreement
            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-50'
            : 'bg-rose-950/40 border-rose-500/50 text-rose-50';

          return (
            <div
              key={row.id}
              role="listitem"
              className={`rounded-lg border px-2.5 py-2 flex flex-col gap-1 transition-colors ${rowClasses}`}
            >
              {/* Top line: Q# + Question + Inline Edit Buttons + Status */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span className="font-mono text-[10px] font-bold opacity-75 shrink-0 tabular-nums">
                    Q{String(row.id).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-semibold text-white leading-tight truncate">
                    {row.title}
                  </span>
                  {row.targetSign && row.traitType && (
                    <span className="hidden sm:inline font-mono text-[10px] text-slate-400 shrink-0">
                      · {row.targetSign} {row.traitType}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onSelectAnswer && (
                    <div
                      className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-950/70 p-0.5 text-[10px] font-mono font-bold"
                      role="group"
                      aria-label={`Change answer for question ${row.id}`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectAnswer(row.id, 1)}
                        title={`Option A: ${row.optionA}`}
                        className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                          row.userAnswer === 1
                            ? 'bg-indigo-500 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        A
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAnswer(row.id, 0)}
                        title={`Option B: ${row.optionB}`}
                        className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                          row.userAnswer === 0
                            ? 'bg-purple-500 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectAnswer(row.id, 'not_sure')}
                        title="No answer / skip"
                        className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                          row.isNoAnswer
                            ? 'bg-blue-500 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        —
                      </button>
                    </div>
                  )}

                  <span
                    className={`inline-flex items-center gap-0.5 text-[10px] font-mono font-bold uppercase tracking-wide w-[54px] justify-end ${
                      row.isNoAnswer
                        ? 'text-blue-300'
                        : row.isAgreement
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {row.isNoAnswer ? (
                      <>
                        <Minus className="w-3 h-3" />
                        <span>Skip</span>
                      </>
                    ) : row.isAgreement ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Agree</span>
                      </>
                    ) : (
                      <>
                        <X className="w-3 h-3" />
                        <span>Miss</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Middle line: Chosen answer */}
              <div className="text-[11px] leading-tight text-slate-200/95 truncate">
                <span className="font-mono font-bold opacity-80 mr-1">
                  {row.isNoAnswer ? '—' : `${row.choiceCode}:`}
                </span>
                <span className={row.isNoAnswer ? 'italic text-blue-200' : ''}>
                  {row.userText}
                </span>
              </div>

              {/* Bottom line: What this answer moves the sign toward */}
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] leading-tight pt-0.5">
                {row.isNoAnswer ? (
                  <span className="text-blue-200/80 italic">No shift (neutral)</span>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-0.5 font-mono uppercase tracking-wider text-slate-300/85 shrink-0">
                      <ArrowRight className="w-2.5 h-2.5" />
                      <span>Toward</span>
                    </span>
                    {row.movedTowardSigns.map((sign) => {
                      const meta = ZODIAC_META[sign];
                      const isComp = sign === comparisonSign;
                      return (
                        <span
                          key={sign}
                          className={`inline-flex items-center gap-0.5 whitespace-nowrap ${
                            isComp
                              ? 'text-white font-bold underline decoration-emerald-400/80 underline-offset-2'
                              : 'text-slate-200/90'
                          }`}
                        >
                          <span className={meta?.color || 'text-slate-300'}>{meta?.symbol}</span>
                          <span>{sign}</span>
                        </span>
                      );
                    })}
                    {row.topElement && (
                      <span className="text-slate-400 font-mono shrink-0">
                        · {row.topElement} lean
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
