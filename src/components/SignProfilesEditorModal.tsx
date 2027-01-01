import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { QUESTIONS, ZODIAC_META, ZODIAC_PROFILES } from '../data/zodiacData';

interface SignProfilesEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: Record<string, number[]>;
  customSigns: Set<string>;
  onSaveProfile: (sign: string, vector: number[]) => void;
  onResetSign: (sign: string) => void;
  onResetAll: () => void;
  onTestSignInQuiz: (sign: string, vector: number[]) => void;
}

const SIGN_ORDER = Object.keys(ZODIAC_PROFILES);

export const SignProfilesEditorModal: React.FC<SignProfilesEditorModalProps> = ({
  isOpen,
  onClose,
  profiles,
  customSigns,
  onSaveProfile,
  onResetSign,
  onResetAll,
  onTestSignInQuiz,
}) => {
  const [selectedSign, setSelectedSign] = useState<string>('Aries');
  const [draft, setDraft] = useState<number[]>(() => [...(profiles.Aries || ZODIAC_PROFILES.Aries)]);
  const [dirty, setDirty] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const base = profiles[selectedSign] || ZODIAC_PROFILES[selectedSign] || [];
    setDraft([...base]);
    setDirty(false);
  }, [isOpen, selectedSign, profiles]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const optionACount = useMemo(() => draft.reduce((sum, v) => sum + (v === 1 ? 1 : 0), 0), [draft]);
  const optionBCount = QUESTIONS.length - optionACount;
  const optionAPct = ((optionACount / QUESTIONS.length) * 100).toFixed(1);

  const conflictAnalysis = useMemo(() => {
    const exactMatches: string[] = [];
    let closestSign = '';
    let minDiff = QUESTIONS.length + 1;

    for (const sign of SIGN_ORDER) {
      if (sign === selectedSign) continue;
      const otherVec = profiles[sign] || ZODIAC_PROFILES[sign] || [];
      let diffs = 0;
      for (let i = 0; i < QUESTIONS.length; i++) {
        if (draft[i] !== otherVec[i]) diffs++;
      }
      if (diffs === 0) exactMatches.push(sign);
      if (diffs < minDiff) {
        minDiff = diffs;
        closestSign = sign;
      }
    }

    return { exactMatches, closestSign, minDiff };
  }, [draft, profiles, selectedSign]);

  if (!isOpen) return null;

  const meta = ZODIAC_META[selectedSign] || ZODIAC_META.Aries;
  const isSelectedCustom = customSigns.has(selectedSign);
  const isBalanced = Math.abs(optionACount - QUESTIONS.length / 2) <= 3;

  const handleToggleQuestion = (archetypeKey: number, val: 1 | 0) => {
    setDraft((prev) => {
      const next = [...prev];
      next[archetypeKey] = val;
      return next;
    });
    setDirty(true);
  };

  const handleSave = () => {
    onSaveProfile(selectedSign, draft);
    setDirty(false);
  };

  const handleTest = () => {
    if (dirty) {
      onSaveProfile(selectedSign, draft);
      setDirty(false);
    }
    onTestSignInQuiz(selectedSign, draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 bg-slate-950/60 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Tools · Profile Builder</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Edit All 12 Sign Answer Profiles
            </h3>
            <p className="text-xs text-slate-400">
              Customize which Option A or B counts as a match for each Zodiac sign across all {QUESTIONS.length} questions. Changes save locally and update quiz scoring right away.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign profile builder"
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 12-Sign Selector Strip */}
        <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950/30">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {SIGN_ORDER.map((sign) => {
              const sMeta = ZODIAC_META[sign];
              const active = sign === selectedSign;
              const isCustom = customSigns.has(sign);
              return (
                <button
                  key={sign}
                  type="button"
                  onClick={() => setSelectedSign(sign)}
                  className={`px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer relative ${
                    active
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/20'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <span className={active ? 'text-white' : sMeta.color}>{sMeta.symbol}</span>
                  <span className="truncate">{sign}</span>
                  {isCustom && (
                    <span
                      title="Customized profile"
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        active ? 'bg-amber-300' : 'bg-indigo-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Sign Balance & Conflict Banner */}
        <div className="px-5 sm:px-6 py-3.5 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="text-sm font-bold text-white flex items-center gap-1.5">
              <span className={meta.color}>{meta.symbol}</span>
              <span>{selectedSign}</span>
            </span>
            <span className="font-mono tabular-nums text-slate-300">
              A: <span className="font-bold text-indigo-300">{optionACount}</span> · B:{' '}
              <span className="font-bold text-purple-300">{optionBCount}</span> ({optionAPct}% A)
            </span>
            {isSelectedCustom && (
              <span className="text-indigo-300 font-medium">Custom override active</span>
            )}
            {!isBalanced && (
              <span className="text-amber-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Skewed A/B ratio
              </span>
            )}
          </div>

          <div className="text-xs flex items-center gap-1.5">
            {conflictAnalysis.exactMatches.length > 0 ? (
              <span className="text-rose-400 font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Duplicate profile with {conflictAnalysis.exactMatches.join(', ')}
              </span>
            ) : conflictAnalysis.minDiff <= 2 ? (
              <span className="text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Only {conflictAnalysis.minDiff} trait diff from {conflictAnalysis.closestSign}
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Unique (closest: {conflictAnalysis.closestSign}, {conflictAnalysis.minDiff} diffs)
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Question Toggle List */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-3">
          {QUESTIONS.map((q) => {
            const val = draft[q.archetypeKey] === 1 ? 1 : 0;
            return (
              <div
                key={q.id}
                className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="font-mono text-xs font-bold text-indigo-400 tabular-nums w-7 shrink-0 pt-0.5">
                      Q{String(q.id).padStart(2, '0')}
                    </span>
                    <div className="text-xs sm:text-sm font-semibold text-slate-100 leading-snug">
                      {q.title}
                    </div>
                  </div>
                  {q.targetSign && q.traitType && (
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      {q.targetSign} · {q.traitType}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-9">
                  <button
                    type="button"
                    onClick={() => handleToggleQuestion(q.archetypeKey, 1)}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors flex items-center gap-2 cursor-pointer ${
                      val === 1
                        ? 'border-indigo-500 bg-indigo-500/20 text-white font-semibold'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] w-5 h-5 rounded flex items-center justify-center shrink-0 ${
                        val === 1
                          ? 'bg-indigo-500 text-white font-bold'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      A
                    </span>
                    <span className="leading-snug">{q.optionA}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleQuestion(q.archetypeKey, 0)}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors flex items-center gap-2 cursor-pointer ${
                      val === 0
                        ? 'border-purple-500 bg-purple-500/20 text-white font-semibold'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] w-5 h-5 rounded flex items-center justify-center shrink-0 ${
                        val === 0
                          ? 'bg-purple-500 text-white font-bold'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      B
                    </span>
                    <span className="leading-snug">{q.optionB}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:px-6 border-t border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => onResetSign(selectedSign)}
              disabled={!isSelectedCustom && !dirty}
              className="px-3 py-2 text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset {selectedSign}</span>
            </button>
            <button
              type="button"
              onClick={onResetAll}
              disabled={customSigns.size === 0}
              className="px-3 py-2 text-rose-400 hover:text-rose-300 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Reset all signs
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleTest}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-indigo-400" />
              <span>Test in Quiz</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty}
              className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/20 disabled:opacity-40 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{dirty ? `Save ${selectedSign}` : 'Saved'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
