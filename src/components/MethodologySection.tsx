import React from 'react';
import {
  BookOpen,
  Brain,
  EyeOff,
  Percent,
  Sigma,
  Network,
  Sliders,
  Calendar,
  ListCheck,
  Filter,
  Sparkles,
  Database,
  Share2,
} from 'lucide-react';

export const MethodologySection: React.FC = () => {
  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden space-y-8 shadow-xl">
      <div className="absolute -right-12 -bottom-12 w-52 h-52 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <span>Overview & Scientific Methodology</span>
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Mathematical, psychological, and algorithmic specifications governing the peer trait assessment engine.
        </p>
      </div>

      {/* Part 1: Theoretical & Empirical Methodology */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-wider border-b border-slate-800 pb-2">
          <Brain className="w-4 h-4 text-indigo-400" />
          <span>1. Theoretical & Empirical Methodology</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-300">
          
          {/* Double Blind Protocol */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <EyeOff className="w-4 h-4 text-indigo-400" />
              <span>Double-Blind Protocol</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Mitigates confirmation bias (Barnum/Forer effect). Raters rate observable behaviors without seeing astrological trait expectations during evaluation.
            </p>
          </div>

          {/* Chance-Adjusted Formula */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-indigo-400" />
              <span>Chance-Adjusted Formula</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              For binary forced choices, random chance is 50%. Net accuracy isolates true signal:
              <code className="block bg-slate-900 border border-slate-700 px-2 py-1 mt-1 rounded text-indigo-300 font-mono text-[10px]">
                Net Signal = (Match% - 50%) / 50%
              </code>
            </p>
          </div>

          {/* Binomial Significance */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Sigma className="w-4 h-4 text-indigo-400" />
              <span>Binomial Significance</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Computes cumulative exact binomial probability against the null hypothesis $H_0: p = 0.50$ at scientific significance $\alpha = 0.05$.
            </p>
          </div>

          {/* Vector Similarity Space */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Network className="w-4 h-4 text-indigo-400" />
              <span>Hamming Vector Space</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Evaluates response vectors across all 12 sign archetypes in 25-dimensional discrete Hamming space to generate exact similarity rankings #1 to #12.
            </p>
          </div>

        </div>
      </div>

      {/* Part 2: Data Collection & Architecture */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-wider border-b border-slate-800 pb-2">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <span>2. Data Architecture & Multi-Peer Consensus</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-300">
          
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Database className="w-4 h-4 text-indigo-400" />
              <span>Persistent Cloud Collections</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Every submission is persistently stored in Firestore with Subject ID, Rater UID, timestamp, relationship, and 25-trait vector.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <ListCheck className="w-4 h-4 text-indigo-400" />
              <span>Multi-Peer Correlation</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              When multiple peers evaluate the same Subject ID, the consensus engine calculates pairwise agreement percentage and consensus trait vectors in real-time.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Share2 className="w-4 h-4 text-indigo-400" />
              <span>Social OAuth & Sharing</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Supports Google and Facebook OAuth sign-in, unique subject invitation links, and native Facebook sharing to collect peer ratings effortlessly.
            </p>
          </div>

        </div>
      </div>

    </section>
  );
};
