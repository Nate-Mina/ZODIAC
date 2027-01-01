import React from 'react';
import { TraitQuestion, AnswerValue } from '../types';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';

interface QuestionCardProps {
  question: TraitQuestion;
  selectedAnswer: AnswerValue;
  onSelectAnswer: (questionId: number, val: AnswerValue) => void;
  isLocked: boolean;
  matchStatus?: 'match' | 'disagreement' | 'neutral' | null;
  disabled?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  selectedAnswer,
  onSelectAnswer,
  isLocked,
  matchStatus,
  disabled = false,
}) => {
  const isMatch = matchStatus === 'match';
  const isDisagree = matchStatus === 'disagreement';
  const isNeutral = matchStatus === 'neutral';

  return (
    <div
      className={`q-card rounded-2xl p-4 sm:p-5 transition-all duration-200 flex flex-col justify-between space-y-3.5 border ${
        isLocked && isDisagree
          ? 'bg-rose-950/20 border-rose-500/40 ring-1 ring-rose-500/20'
          : isLocked && isMatch
          ? 'bg-emerald-950/20 border-emerald-500/40 ring-1 ring-emerald-500/20'
          : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Question Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-lg bg-indigo-950/80 border border-indigo-500/30 text-indigo-400 font-mono font-bold text-xs flex items-center justify-center flex-shrink-0">
            {question.id}
          </span>
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200 leading-snug">
            {question.title}
          </h3>
        </div>

        {/* Lock Evaluation Badge */}
        {isLocked && (
          <div>
            {isMatch && (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" /> Matched
              </span>
            )}
            {isDisagree && (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-500/30">
                <XCircle className="w-2.5 h-2.5 text-rose-400" /> Disagreed
              </span>
            )}
            {isNeutral && (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                <HelpCircle className="w-2.5 h-2.5 text-slate-400" /> Neutral
              </span>
            )}
          </div>
        )}
      </div>

      {/* Options List */}
      <div className="space-y-2 text-xs">
        
        {/* Option A (value: 1) */}
        <label
          className={`block cursor-pointer select-none rounded-xl border p-2.5 sm:p-3 transition-all ${
            selectedAnswer === 1
              ? 'border-indigo-500 bg-indigo-500/15 text-white shadow-md shadow-indigo-500/10'
              : 'border-slate-800 bg-slate-950/50 hover:bg-slate-800/60 hover:border-slate-700 text-slate-300'
          } ${disabled ? 'opacity-70 pointer-events-none' : ''}`}
        >
          <input
            type="radio"
            name={`q_${question.id}`}
            value="1"
            checked={selectedAnswer === 1}
            onChange={() => onSelectAnswer(question.id, 1)}
            disabled={disabled}
            className="hidden"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium leading-tight">
              {question.optionA}
            </span>
            <div
              className={`w-3.5 h-3.5 rounded-full border flex-shrink-0 transition-all ${
                selectedAnswer === 1
                  ? 'border-indigo-500 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]'
                  : 'border-slate-600'
              }`}
            />
          </div>
        </label>

        {/* Option B (value: 0) */}
        <label
          className={`block cursor-pointer select-none rounded-xl border p-2.5 sm:p-3 transition-all ${
            selectedAnswer === 0
              ? 'border-indigo-500 bg-indigo-500/15 text-white shadow-md shadow-indigo-500/10'
              : 'border-slate-800 bg-slate-950/50 hover:bg-slate-800/60 hover:border-slate-700 text-slate-300'
          } ${disabled ? 'opacity-70 pointer-events-none' : ''}`}
        >
          <input
            type="radio"
            name={`q_${question.id}`}
            value="0"
            checked={selectedAnswer === 0}
            onChange={() => onSelectAnswer(question.id, 0)}
            disabled={disabled}
            className="hidden"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium leading-tight">
              {question.optionB}
            </span>
            <div
              className={`w-3.5 h-3.5 rounded-full border flex-shrink-0 transition-all ${
                selectedAnswer === 0
                  ? 'border-indigo-500 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]'
                  : 'border-slate-600'
              }`}
            />
          </div>
        </label>

        {/* Not Sure / Neutral */}
        <label
          className={`block cursor-pointer select-none rounded-xl border p-2 sm:p-2.5 transition-all ${
            selectedAnswer === 'not_sure'
              ? 'border-slate-600 bg-slate-800 text-slate-200'
              : 'border-transparent bg-transparent hover:bg-slate-800/30 text-slate-500'
          } ${disabled ? 'opacity-70 pointer-events-none' : ''}`}
        >
          <input
            type="radio"
            name={`q_${question.id}`}
            value="not_sure"
            checked={selectedAnswer === 'not_sure'}
            onChange={() => onSelectAnswer(question.id, 'not_sure')}
            disabled={disabled}
            className="hidden"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium">Not Sure / Neutral</span>
            <div
              className={`w-3 h-3 rounded-full border flex-shrink-0 transition-all ${
                selectedAnswer === 'not_sure'
                  ? 'border-slate-400 bg-slate-400'
                  : 'border-slate-700'
              }`}
            />
          </div>
        </label>

      </div>
    </div>
  );
};
