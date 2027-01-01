import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  ChevronDown,
  Download,
  Copy,
  FileSpreadsheet,
  Users,
  RotateCcw,
  LogOut,
  Wand2,
  User as UserIcon,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { AuthUserProfile, SignRanking } from '../types';
import { ZODIAC_META, ZODIAC_PROFILES } from '../data/zodiacData';
import { SoundMode } from '../utils/sound';

interface HeaderProps {
  activeSection: 'quiz' | 'scoreboard' | 'stats';
  onNavigate: (section: 'quiz' | 'scoreboard' | 'stats') => void;
  user: AuthUserProfile | null;
  onLoginGoogle: () => void;
  onLoginFacebook: () => void;
  onLoginAnonymous: () => void;
  onLogout: () => void;
  onOpenShareModal: () => void;
  onOpenConsensusModal: () => void;
  onOpenGoogleFormsModal: () => void;
  onOpenProfilesEditor: () => void;
  customProfilesCount: number;
  onCopyCsv: () => void;
  onDownloadCsv: () => void;
  onResetQuiz: () => void;
  onSampleFill: (sign?: string) => void;
  peerEvaluationsCount: number;
  soundMode: SoundMode;
  onCycleSoundMode: () => void;
  topRankings: SignRanking[];
  answeredCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onNavigate,
  user,
  onLoginGoogle,
  onLoginFacebook,
  onLoginAnonymous,
  onLogout,
  onOpenShareModal,
  onOpenConsensusModal,
  onOpenGoogleFormsModal,
  onOpenProfilesEditor,
  customProfilesCount,
  onCopyCsv,
  onDownloadCsv,
  onResetQuiz,
  onSampleFill,
  peerEvaluationsCount,
  soundMode,
  onCycleSoundMode,
  topRankings,
  answeredCount,
}) => {
  const [toolsOpen, setToolsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setToolsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const navLinkClass = (isActive: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
      isActive
        ? 'text-indigo-400 border-b border-indigo-400'
        : 'text-slate-400 hover:text-slate-100 border-b border-transparent'
    }`;

  const topThree = topRankings.slice(0, 3);
  const soundLabel =
    soundMode === 'normal'
      ? 'Click sound: Normal (click for Fast)'
      : soundMode === 'fast'
      ? 'Click sound: Fast (click to Mute)'
      : 'Click sound: Off (click for Normal)';

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-5">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('quiz')}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white hover:text-indigo-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span>Zodiac Sign Guesser</span>
        </button>

        {/* Zone 2: Minimal text links + tucked Tools menu */}
        <nav className="flex items-center gap-4 sm:gap-7">
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className={navLinkClass(activeSection === 'quiz')}
          >
            Quiz
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scoreboard')}
            className={`${navLinkClass(activeSection === 'scoreboard')} hidden sm:inline-block`}
          >
            Scoreboard
          </button>
          <button
            type="button"
            onClick={() => onNavigate('stats')}
            className={`${navLinkClass(activeSection === 'stats')} hidden sm:inline-block`}
          >
            Statistics
          </button>

          {/* Tools dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              aria-expanded={toolsOpen}
              className="flex items-center gap-1 text-sm font-medium text-slate-400 hover:text-slate-100 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>Tools</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${toolsOpen ? 'rotate-180' : ''}`} />
            </button>

            {toolsOpen && (
              <div className="absolute right-0 mt-3 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 text-sm">
                <div className="sm:hidden pb-2 mb-2 border-b border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('scoreboard');
                      setToolsOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Scoreboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('stats');
                      setToolsOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Statistics
                  </button>
                </div>

                <div className="px-4 pt-1 pb-1.5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  Data &amp; Export
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onOpenConsensusModal();
                    setToolsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-indigo-400" />
                    <span>Peer Matrix</span>
                  </span>
                  {peerEvaluationsCount > 0 && (
                    <span className="font-mono text-xs tabular-nums text-indigo-300">{peerEvaluationsCount}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCopyCsv();
                    setToolsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4 text-slate-400" />
                  <span>Copy CSV Row</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDownloadCsv();
                    setToolsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-slate-400" />
                  <span>Download CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenGoogleFormsModal();
                    setToolsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-purple-400" />
                  <span>Google Forms Script</span>
                </button>

                <div className="my-2 border-t border-slate-800" />
                <div className="px-4 pt-1 pb-1.5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  Quiz Utilities
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onOpenProfilesEditor();
                    setToolsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
                    <span>Edit 12 Sign Profiles</span>
                  </span>
                  {customProfilesCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-indigo-300">
                      {customProfilesCount}
                    </span>
                  )}
                </button>
                <div className="px-4 py-1.5 flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-indigo-400 shrink-0" />
                  <select
                    aria-label="Fill sample answers for a sign"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        onSampleFill(e.target.value === 'random' ? undefined : e.target.value);
                        e.target.value = '';
                        setToolsOpen(false);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="" disabled>Try a sample sign…</option>
                    <option value="random">Random sign</option>
                    {Object.keys(ZODIAC_PROFILES).map((s) => (
                      <option key={s} value={s}>{s} (100% profile)</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onResetQuiz();
                    setToolsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-rose-400 hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Quiz</span>
                </button>

                <div className="my-2 border-t border-slate-800" />
                {user ? (
                  <div className="px-4 py-1.5 space-y-2">
                    <div className="flex items-center gap-2.5">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'Account avatar'}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover ring-1 ring-indigo-500/50"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-indigo-950 flex items-center justify-center text-xs text-indigo-300">
                          <UserIcon className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">
                          {user.displayName || 'Signed in'}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {user.email || `${user.provider} session`}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onLogout();
                        setToolsOpen(false);
                      }}
                      className="w-full py-1.5 text-left text-xs text-slate-400 hover:text-white flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                ) : (
                  <div className="px-4 py-1.5 space-y-1.5">
                    <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold pb-0.5">
                      Sync Account (Optional)
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onLoginGoogle();
                          setToolsOpen(false);
                        }}
                        className="flex-1 py-1.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 transition-colors cursor-pointer"
                      >
                        Google
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onLoginFacebook();
                          setToolsOpen(false);
                        }}
                        className="flex-1 py-1.5 px-2 bg-[#1877F2]/90 hover:bg-[#1877F2] rounded-lg text-xs text-white font-medium transition-colors cursor-pointer"
                      >
                        Facebook
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onLoginAnonymous();
                          setToolsOpen(false);
                        }}
                        className="flex-1 py-1.5 px-2 bg-slate-950 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        Guest
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Top 3 live strip (desktop) + Sound mode toggle + Share */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Inline Top 3 guessed signs on lg+ */}
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            title="Top 3 guessed signs (click to jump to top)"
            className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-indigo-500/35 hover:border-indigo-400/70 transition-colors cursor-pointer"
          >
            <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 font-bold shrink-0">
              Top 3
            </span>
            <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
              {topThree.map((r, idx) => {
                const meta = ZODIAC_META[r.sign];
                const isLead = answeredCount > 0 && idx === 0;
                return (
                  <span
                    key={r.sign}
                    className={`inline-flex items-center gap-0.5 whitespace-nowrap ${
                      isLead ? 'text-white font-bold' : 'text-slate-300'
                    }`}
                  >
                    <span className={meta?.color || 'text-indigo-300'}>{meta?.symbol}</span>
                    <span className="hidden xl:inline">{r.sign.slice(0, 3)}</span>
                    <span className={isLead ? 'text-emerald-400' : 'text-slate-400'}>
                      {r.likelihoodPct.toFixed(0)}%
                    </span>
                  </span>
                );
              })}
            </div>
          </button>

          <button
            type="button"
            onClick={onCycleSoundMode}
            aria-label={soundLabel}
            title={soundLabel}
            className="px-2 py-1.5 rounded-lg text-slate-300 hover:text-white bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-mono"
          >
            {soundMode === 'normal' ? (
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
            ) : soundMode === 'fast' ? (
              <Zap className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span className="hidden sm:inline capitalize">{soundMode === 'muted' ? 'Off' : soundMode}</span>
          </button>

          <button
            type="button"
            onClick={onOpenShareModal}
            className="px-3.5 sm:px-4 py-2 text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg shadow-md shadow-indigo-600/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Share
          </button>
        </div>
      </div>

      {/* Compact Top 3 sub-bar on mobile/tablet so it never floats over content */}
      <div className="lg:hidden border-t border-slate-800/80 bg-slate-950/85 px-4 py-1.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 text-[11px] font-mono tabular-nums">
          <span className="text-[10px] uppercase tracking-wider text-indigo-300 font-bold shrink-0">
            Top 3 {answeredCount > 0 ? 'Live' : ''}
          </span>
          <div className="flex items-center gap-3 overflow-x-auto">
            {topThree.map((r, idx) => {
              const meta = ZODIAC_META[r.sign];
              const isLead = answeredCount > 0 && idx === 0;
              return (
                <span
                  key={r.sign}
                  className={`inline-flex items-center gap-1 whitespace-nowrap ${
                    isLead ? 'text-white font-bold' : 'text-slate-300'
                  }`}
                >
                  <span className={meta?.color || 'text-indigo-300'}>{meta?.symbol}</span>
                  <span>{r.sign}</span>
                  <span className={isLead ? 'text-emerald-400' : 'text-slate-400'}>
                    {r.likelihoodPct.toFixed(0)}%
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};
