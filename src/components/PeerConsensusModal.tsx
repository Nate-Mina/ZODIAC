import React, { useMemo, useState } from 'react';
import { X, Users, Share2 } from 'lucide-react';
import { PeerConsensus, StatisticalResult } from '../types';
import { QUESTIONS, ZODIAC_META } from '../data/zodiacData';

interface PeerConsensusModalProps {
  isOpen: boolean;
  onClose: () => void;
  consensus: PeerConsensus | null;
  subjectId: string;
  currentStats?: StatisticalResult;
  onOpenShareModal?: () => void;
}

export const PeerConsensusModal: React.FC<PeerConsensusModalProps> = ({
  isOpen,
  onClose,
  consensus,
  subjectId,
  currentStats,
  onOpenShareModal,
}) => {
  const [activeTab, setActiveTab] = useState<'consensus' | 'raters' | 'breakdown'>('consensus');
  const [voteFilter, setVoteFilter] = useState<'all' | 'split' | 'strong'>('all');

  const filteredQuestions = useMemo(() => {
    if (!consensus) return [];
    return QUESTIONS.filter((q) => {
      const v = consensus.consensusVector[q.id];
      if (!v) return false;
      if (voteFilter === 'split') return v.votesA > 0 && v.votesB > 0;
      if (voteFilter === 'strong') return v.agreementPct >= 75 && v.votesA + v.votesB >= 2;
      return true;
    });
  }, [consensus, voteFilter]);

  if (!isOpen) return null;

  const peerTopSign = consensus?.allSignRankings?.[0]?.sign || null;
  const selfTopSign = currentStats && currentStats.evaluated > 0 ? currentStats.guessedSign : null;
  const selfMatchesPeers = Boolean(peerTopSign && selfTopSign && peerTopSign === selfTopSign);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-950/50">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Peer Consensus Matrix
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              Tracking ID: {subjectId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close peer matrix"
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 border-b border-slate-800 text-xs bg-slate-950/30">
          <div className="flex items-center gap-6">
            {(['consensus', 'raters', 'breakdown'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`py-3 border-b-2 transition-colors capitalize cursor-pointer ${
                  activeTab === tab
                    ? 'border-indigo-500 text-indigo-400 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab === 'raters'
                  ? `Evaluators (${consensus?.totalRaters || 0})`
                  : tab === 'breakdown'
                  ? 'Trait Votes'
                  : 'Overview'}
              </button>
            ))}
          </div>

          {onOpenShareModal && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenShareModal();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 text-indigo-300 hover:text-white font-semibold py-2 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Invite friends</span>
            </button>
          )}
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {!consensus || consensus.totalRaters === 0 ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto">
                <Users className="w-5 h-5 text-slate-400" />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-white">
                  No peer evaluations yet for {subjectId}.
                </p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Share the invite link so friends can independently answer all {QUESTIONS.length} questions and compare consensus here.
                </p>
              </div>
              {onOpenShareModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenShareModal();
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Invite Friends</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {activeTab === 'consensus' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-center">
                      <div className="font-mono text-2xl font-bold text-white tabular-nums">
                        {consensus.totalRaters}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Evaluators</div>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-center">
                      <div className="font-mono text-2xl font-bold text-purple-400 tabular-nums">
                        {consensus.interRaterReliabilityPct.toFixed(0)}%
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Agreement</div>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-center">
                      <div className="font-mono text-2xl font-bold text-indigo-400 tabular-nums">
                        {consensus.consensusObservedPct.toFixed(0)}%
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Consensus match</div>
                    </div>
                    <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-3.5 text-center">
                      <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                        {consensus.consensusNetAdjusted >= 0 ? '+' : ''}
                        {consensus.consensusNetAdjusted.toFixed(0)}%
                      </div>
                      <div className="text-[11px] text-indigo-300/80 mt-0.5">Net signal</div>
                    </div>
                  </div>

                  {/* Self vs Peers side-by-side comparison */}
                  {selfTopSign && peerTopSign && (
                    <div
                      className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                        selfMatchesPeers
                          ? 'bg-emerald-950/25 border-emerald-500/40'
                          : 'bg-slate-950/70 border-slate-800'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                        <div>
                          <span className="text-slate-400 font-mono uppercase tracking-wider mr-1.5">
                            Your guess:
                          </span>
                          <span className="text-white font-bold">
                            {ZODIAC_META[selfTopSign]?.symbol} {selfTopSign}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-mono uppercase tracking-wider mr-1.5">
                            Peer consensus:
                          </span>
                          <span className="text-indigo-200 font-bold">
                            {ZODIAC_META[peerTopSign]?.symbol} {peerTopSign}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`font-mono font-bold uppercase tracking-wider shrink-0 ${
                          selfMatchesPeers ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {selfMatchesPeers ? 'Self & peers agree' : 'Different reads'}
                      </span>
                    </div>
                  )}

                  {/* Top Consensus Sign Bars */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400 pb-1">
                      <span>Peer consensus rankings</span>
                      <span>Likelihood · Match</span>
                    </div>
                    {consensus.allSignRankings.slice(0, 6).map((r, idx) => {
                      const meta = ZODIAC_META[r.sign];
                      const isTarget = r.sign === consensus.calculatedSign;
                      return (
                        <div key={r.sign} className="space-y-1">
                          <div className="flex items-center justify-between text-xs sm:text-sm gap-3">
                            <span
                              className={`flex items-center gap-1.5 ${
                                isTarget ? 'text-emerald-300 font-semibold' : idx === 0 ? 'text-white font-semibold' : 'text-slate-300'
                              }`}
                            >
                              <span className="font-mono text-[11px] text-slate-500 w-5 tabular-nums">
                                #{idx + 1}
                              </span>
                              <span className={meta?.color}>{meta?.symbol}</span>
                              <span>{r.sign}</span>
                              {isTarget && (
                                <span className="text-[10px] font-mono text-emerald-400">
                                  · Target
                                </span>
                              )}
                            </span>
                            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                              <span className={idx === 0 ? 'text-emerald-400 font-bold' : 'text-indigo-300'}>
                                {r.likelihoodPct.toFixed(0)}%
                              </span>
                              <span className="text-slate-400 w-9 text-right">
                                {r.pct.toFixed(0)}%
                              </span>
                            </div>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                idx === 0
                                  ? 'bg-gradient-to-r from-indigo-500 to-purple-400'
                                  : isTarget
                                  ? 'bg-emerald-500/80'
                                  : 'bg-slate-600'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(2, r.likelihoodPct))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'raters' && (
                <div className="divide-y divide-slate-800">
                  {consensus.ratersList.map((r, idx) => (
                    <div key={idx} className="py-3 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <div className="text-slate-100 font-medium">
                          {r.raterName || 'Anonymous'}
                          <span className="text-xs text-slate-400 font-normal"> · {r.relationship}</span>
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs tabular-nums text-emerald-400 font-bold">
                        {r.observedPct.toFixed(0)}% match
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'breakdown' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {([
                      { id: 'all', label: `All (${QUESTIONS.length})` },
                      { id: 'split', label: 'Split votes' },
                      { id: 'strong', label: 'Strong consensus (75%+)' },
                    ] as const).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setVoteFilter(f.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          voteFilter === f.id
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {filteredQuestions.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">
                      No traits match this vote filter yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-800">
                      {filteredQuestions.map((q) => {
                        const v = consensus.consensusVector[q.id];
                        const isSplit = v.votesA > 0 && v.votesB > 0;
                        return (
                          <div key={q.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                            <span className="text-slate-200 truncate">
                              <span className="font-mono text-slate-500 mr-1.5">Q{String(q.id).padStart(2, '0')}</span>
                              {q.title}
                            </span>
                            <span
                              className={`font-mono tabular-nums shrink-0 ${
                                isSplit ? 'text-amber-300' : 'text-emerald-300'
                              }`}
                            >
                              A:{v.votesA} · B:{v.votesB} · {v.agreementPct.toFixed(0)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
