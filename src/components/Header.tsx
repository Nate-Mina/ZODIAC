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
} from 'lucide-react';
import { AuthUserProfile } from '../types';
import { ZODIAC_PROFILES } from '../data/zodiacData';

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
  isSoundMuted: boolean;
  onToggleSound: () => void;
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
  isSoundMuted,
  onToggleSound,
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

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 sm:gap-8">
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

        {/* Zone 3: Sound toggle + primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={isSoundMuted ? 'Unmute click sound' : 'Mute click sound'}
            title={isSoundMuted ? 'Unmute click sound' : 'Mute click sound'}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenShareModal}
            className="px-4 py-2 text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg shadow-md shadow-indigo-600/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Share
          </button>
        </div>
      </div>
    </header>
  );
};
