import React, { useEffect, useState } from 'react';
import { X, Send, CheckCircle2, Calendar, Sparkles } from 'lucide-react';
import { ZODIAC_META, parseDateToSign } from '../data/zodiacData';

interface SubmitActualSignModalProps {
  isOpen: boolean;
  onClose: () => void;
  guessedSign: string;
  initialName: string;
  initialSign: string | null;
  initialBirthDate: string;
  isSubmitting: boolean;
  onSubmit: (payload: { name: string; actualSign: string; birthDate: string }) => Promise<void>;
}

const SIGN_ORDER = Object.keys(ZODIAC_META);

export const SubmitActualSignModal: React.FC<SubmitActualSignModalProps> = ({
  isOpen,
  onClose,
  guessedSign,
  initialName,
  initialSign,
  initialBirthDate,
  isSubmitting,
  onSubmit,
}) => {
  const [name, setName] = useState(initialName);
  const [selectedSign, setSelectedSign] = useState<string>(initialSign || '');
  const [birthDate, setBirthDate] = useState<string>(initialBirthDate);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setSelectedSign(initialSign || '');
      setBirthDate(initialBirthDate);
      setError('');
    }
  }, [isOpen, initialName, initialSign, initialBirthDate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const guessedMeta = ZODIAC_META[guessedSign] || ZODIAC_META.Aries;

  const handleDateChange = (dateStr: string) => {
    setBirthDate(dateStr);
    const derived = parseDateToSign(dateStr);
    if (derived) {
      setSelectedSign(derived);
      setError('');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!selectedSign) {
      setError('Please pick your actual Zodiac sign (or enter your birthday).');
      return;
    }
    setError('');
    await onSubmit({
      name: trimmedName,
      actualSign: selectedSign,
      birthDate,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-indigo-500/40 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden my-auto animate-reveal">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 bg-gradient-to-br from-indigo-950/80 via-slate-950/80 to-purple-950/60 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-indigo-300 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Quiz Complete · Save to Firebase</span>
            </div>
            <h3 className="text-xl font-bold text-white">
              We guessed {guessedMeta.symbol} {guessedSign}!
            </h3>
            <p className="text-xs text-slate-300">
              Enter your name and actual Zodiac sign to record this result in Firebase and update the scoreboard.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleFormSubmit} className="p-5 sm:p-6 space-y-5">
          {/* Name Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="submit-modal-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Your name
            </label>
            <input
              id="submit-modal-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Jordan"
              maxLength={80}
              autoFocus
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Optional Birthday auto-selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="submit-modal-bdate"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Birthday <span className="font-normal normal-case text-slate-500">(optional — auto-selects sign)</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
              <input
                id="submit-modal-bdate"
                type="date"
                value={birthDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm font-mono text-slate-100 [color-scheme:dark] focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Actual Sign 12-Sign Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Actual Zodiac sign
              </span>
              {selectedSign && (
                <span className="text-xs font-mono text-emerald-400 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {ZODIAC_META[selectedSign]?.symbol} {selectedSign}
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {SIGN_ORDER.map((sign) => {
                const meta = ZODIAC_META[sign];
                const active = selectedSign === sign;
                return (
                  <button
                    key={sign}
                    type="button"
                    onClick={() => {
                      setSelectedSign(sign);
                      if (error) setError('');
                    }}
                    aria-pressed={active}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                      active
                        ? 'bg-indigo-600/30 border-indigo-400 text-white shadow-md shadow-indigo-500/20'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    <span className={`text-lg leading-none ${active ? 'text-white' : meta.color}`}>
                      {meta.symbol}
                    </span>
                    <span className="text-[11px] font-semibold leading-tight">{sign}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-400 font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Skip for now
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/25 disabled:opacity-50 transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting…' : 'Submit to Firebase'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
