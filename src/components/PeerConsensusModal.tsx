import React, { useState } from 'react';
import { X, Users } from 'lucide-react';
import { PeerConsensus } from '../types';
import { QUESTIONS } from '../data/zodiacData';

interface PeerConsensusModalProps {
  isOpen: boolean;
  onClose: () => void;
  consensus: PeerConsensus | null;
  subjectId: string;
}

export const PeerConsensusModal: React.FC<PeerConsensusModalProps> = ({
  isOpen,
  onClose,
  consensus,
  subjectId,
}) => {
  const [activeTab, setActiveTab] = useState<'consensus' | 'raters' | 'breakdown'>('consensus');

  if (!isOpen) return null;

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

        <div className="flex items-center gap-6 px-6 border-b border-slate-800 text-xs bg-slate-950/30">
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
              {tab === 'raters' ? `Evaluators (${consensus?.totalRaters || 0})` : tab === 'breakdown' ? 'Trait Votes' : 'Overview'}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {!consensus || consensus.totalRaters === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto">
                <Users className="w-5 h-5 text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-white">
                No peer evaluations yet for {subjectId}.
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Share the invite link so friends can independently answer the {QUESTIONS.length} questions and compare consensus here.
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'consensus' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-center">
                      <div className="font-mono text-2xl font-bold text-white tabular-nums">{consensus.totalRaters}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Evaluators</div>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-center">
                      <div className="font-mono text-2xl font-bold text-purple-400 tabular-nums">{consensus.interRaterReliabilityPct.toFixed(0)}%</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Agreement</div>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-center">
                      <div className="font-mono text-2xl font-bold text-indigo-400 tabular-nums">{consensus.consensusObservedPct.toFixed(0)}%</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Consensus match</div>
                    </div>
                    <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-3.5 text-center">
                      <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                        {consensus.consensusNetAdjusted >= 0 ? '+' : ''}{consensus.consensusNetAdjusted.toFixed(0)}%
                      </div>
                      <div className="text-[11px] text-indigo-300/80 mt-0.5">Net signal</div>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-800">
                    {consensus.allSignRankings.slice(0, 6).map((r, idx) => (
                      <div key={r.sign} className="py-2.5 flex items-center justify-between text-sm">
                        <span className={r.sign === consensus.calculatedSign ? 'text-indigo-300 font-semibold' : 'text-slate-200'}>
                          #{idx + 1} {r.sign}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-slate-400">
                          {r.pct.toFixed(0)}%
                        </span>
                      </div>
                    ))}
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
                <div className="divide-y divide-slate-800">
                  {QUESTIONS.map((q) => {
                    const v = consensus.consensusVector[q.id];
                    return (
                      <div key={q.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                        <span className="text-slate-200 truncate">
                          {q.id}. {q.title}
                        </span>
                        <span className="font-mono tabular-nums text-slate-400 shrink-0">
                          A:{v.votesA} · B:{v.votesB} · {v.agreementPct.toFixed(0)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
