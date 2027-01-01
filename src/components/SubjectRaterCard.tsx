import React, { useState } from 'react';
import {
  User,
  Calendar,
  HeartHandshake,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Search,
  Users,
  IdCard,
} from 'lucide-react';
import { ZODIAC_META } from '../data/zodiacData';
import { SubjectSummary } from '../types';

interface SubjectRaterCardProps {
  subjectId: string;
  setSubjectId: (id: string) => void;
  subjectName: string;
  setSubjectName: (name: string) => void;
  birthDate: string;
  setBirthDate: (date: string) => void;
  calculatedSign: string | null;
  guessedSign?: string | null;
  answeredCount?: number;
  raterName: string;
  setRaterName: (name: string) => void;
  relationship: string;
  setRelationship: (rel: string) => void;
  raterId: string;
  recentSubjects: SubjectSummary[];
  onSelectRecentSubject: (subject: SubjectSummary) => void;
  disabled?: boolean;
}

export const SubjectRaterCard: React.FC<SubjectRaterCardProps> = ({
  subjectId,
  setSubjectId,
  subjectName,
  setSubjectName,
  birthDate,
  setBirthDate,
  calculatedSign,
  guessedSign,
  answeredCount = 0,
  raterName,
  setRaterName,
  relationship,
  setRelationship,
  raterId,
  recentSubjects,
  onSelectRecentSubject,
  disabled = false,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [showRecentDropdown, setShowRecentDropdown] = useState(false);

  const actualMeta = calculatedSign ? ZODIAC_META[calculatedSign] : null;
  const guessedMeta = guessedSign ? ZODIAC_META[guessedSign] : null;

  const generateRandomSubjectId = () => {
    const id = `SUBJ-${Math.floor(100 + Math.random() * 900)}`;
    setSubjectId(id);
  };

  const handleCopySubjectLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('subjectId', subjectId);
    if (birthDate) url.searchParams.set('bdate', birthDate);
    if (subjectName) url.searchParams.set('name', subjectName);
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      <div className="absolute -right-10 -top-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header of Section */}
      <div className="border-b border-slate-800 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>Subject & Evaluator Parameters</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Each subject is assigned a unique tracking identifier. No birthday is required — the quiz will guess the Zodiac sign from the behavioral answers!
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Calculated / Guessed Zodiac Badge */}
          {birthDate && calculatedSign && actualMeta ? (
            <div className="px-3.5 py-1.5 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-xs font-mono flex items-center gap-2 shadow-inner">
              <span className="text-base leading-none">{actualMeta.symbol}</span>
              <span className="font-bold">Actual: {calculatedSign} ({actualMeta.element})</span>
            </div>
          ) : guessedSign && answeredCount > 0 && guessedMeta ? (
            <div className="px-3.5 py-1.5 rounded-xl bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-mono flex items-center gap-2 shadow-inner">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-base leading-none">{guessedMeta.symbol}</span>
              <span className="font-bold">Guessed: {guessedSign} ({guessedMeta.element})</span>
            </div>
          ) : (
            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 text-xs font-mono flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Guess Mode (No Birthday Needed)</span>
            </div>
          )}

          {/* Share Subject Evaluation Link */}
          {subjectId && (
            <button
              type="button"
              onClick={handleCopySubjectLink}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Copy link for friends to evaluate this specific subject"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied Link' : 'Share Link'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Form Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Field 1: Subject ID & Quick Search / Switch */}
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Subject ID <span className="text-rose-400">*</span>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={generateRandomSubjectId}
                disabled={disabled}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 transition cursor-pointer"
                title="Generate new random ID"
              >
                <RefreshCw className="w-3 h-3" /> Auto ID
              </button>
              {recentSubjects.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowRecentDropdown(!showRecentDropdown)}
                  className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-0.5 transition ml-1 cursor-pointer"
                >
                  <Users className="w-3 h-3" /> History ({recentSubjects.length})
                </button>
              )}
            </div>
          </div>

          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              disabled={disabled}
              required
              placeholder="e.g. SUBJ-104 or Alex"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition disabled:opacity-60 font-mono"
            />
          </div>

          {/* Recent Subjects Dropdown */}
          {showRecentDropdown && recentSubjects.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl p-2 shadow-2xl z-30 max-h-48 overflow-y-auto space-y-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 px-2 py-1">Saved Subjects</div>
              {recentSubjects.map((s) => (
                <button
                  key={s.subjectId}
                  type="button"
                  onClick={() => {
                    onSelectRecentSubject(s);
                    setShowRecentDropdown(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-800 text-xs text-slate-200 flex items-center justify-between transition cursor-pointer"
                >
                  <span className="font-mono text-indigo-300 truncate">{s.subjectId}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{s.calculatedSign || 'Sign'}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Field 2: Subject Birthday (Optional) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <span>Subject Birthday</span>
              <span className="text-[10px] text-slate-400 font-mono font-normal lowercase">(optional)</span>
            </label>
            {birthDate && (
              <button
                type="button"
                onClick={() => setBirthDate('')}
                disabled={disabled}
                className="text-[11px] text-rose-400 hover:text-rose-300 transition cursor-pointer"
                title="Clear birthday to use Guess Mode"
              >
                ✕ Clear (Guess Mode)
              </button>
            )}
          </div>
          <div className="relative">
            <Calendar className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              disabled={disabled}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition disabled:opacity-60 [color-scheme:dark] font-mono"
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">
            {birthDate ? (
              <span className="text-indigo-300">
                Birthday set. Quiz will guess and check accuracy!
              </span>
            ) : (
              <span className="text-emerald-400/90 font-medium">
                ✨ <strong>No birthday needed!</strong> We guess your sign from answers.
              </span>
            )}
          </p>
        </div>

        {/* Field 3: Rater Name */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Evaluator Name
            </label>
            <span className="text-[11px] text-slate-500 font-mono">ID: {raterId.slice(0, 6)}</span>
          </div>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={raterName}
              onChange={(e) => setRaterName(e.target.value)}
              disabled={disabled}
              placeholder="e.g. Peer Evaluator"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition disabled:opacity-60"
            />
          </div>
        </div>

        {/* Field 4: Relationship */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Relationship
          </label>
          <div className="relative">
            <HeartHandshake className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              disabled={disabled}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition disabled:opacity-60 cursor-pointer"
            >
              <option value="Close Friend">Close Friend</option>
              <option value="Family Member">Family Member</option>
              <option value="Coworker">Coworker / Peer</option>
              <option value="Partner">Partner / Spouse</option>
              <option value="Acquaintance">Acquaintance</option>
              <option value="Self">Self-Assessment</option>
            </select>
          </div>
        </div>

      </div>
    </section>
  );
};
