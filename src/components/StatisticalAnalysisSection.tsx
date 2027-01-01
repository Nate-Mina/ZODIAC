import React, { useState } from 'react';
import { ChevronDown, ChevronUp, TrendingUp, Flame, Mountain, Wind, Droplets, Radar, PieChart } from 'lucide-react';
import { ElementShare, StatisticalResult } from '../types';
import { QUESTIONS, ZODIAC_META } from '../data/zodiacData';

interface StatisticalAnalysisSectionProps {
  stats: StatisticalResult | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
  answeredCount: number;
}

const getElementIcon = (element: string) => {
  switch (element) {
    case 'Fire':
      return <Flame className="w-4 h-4 text-rose-400" />;
    case 'Earth':
      return <Mountain className="w-4 h-4 text-emerald-400" />;
    case 'Air':
      return <Wind className="w-4 h-4 text-sky-400" />;
    case 'Water':
      return <Droplets className="w-4 h-4 text-cyan-400" />;
    default:
      return null;
  }
};

const ELEMENT_AXIS_ORDER: Array<ElementShare['element']> = ['Fire', 'Earth', 'Air', 'Water'];

export const StatisticalAnalysisSection: React.FC<StatisticalAnalysisSectionProps> = ({
  stats,
  isExpanded,
  onToggleExpand,
  answeredCount,
}) => {
  const [chartView, setChartView] = useState<'radar' | 'donut'>('radar');
  const [radarMetric, setRadarMetric] = useState<'affinity' | 'share'>('affinity');
  const [hoveredElement, setHoveredElement] = useState<ElementShare['element'] | null>(null);

  const isSignificant = stats ? stats.pValue < 0.05 && stats.evaluated >= 5 : false;
  const netAdjusted = stats ? stats.netAdjusted : 0;

  return (
    <section
      id="statistics"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"
    >
      <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl">
        {/* Collapsible Header */}
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="w-full flex items-center justify-between gap-4 text-left group cursor-pointer"
        >
          <div className="space-y-1">
            <p className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Optional Breakdown</span>
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-white group-hover:text-indigo-300 transition-colors">
              Full Rankings &amp; Statistical Signal
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              See elemental radar affinities, how all 12 signs compare, chance-adjusted match rate, and exact binomial p-value.
            </p>
          </div>

          <span className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 shrink-0">
            <span>{isExpanded ? 'Hide' : 'Explore'}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {isExpanded && (
          <div className="mt-8 pt-6 border-t border-slate-800 space-y-8 animate-question-enter">
            {!stats || answeredCount === 0 ? (
              <p className="text-sm text-slate-400 py-2">
                Answer a few quiz questions above to populate the statistical breakdown.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
                    <div className="font-mono text-2xl font-bold text-white tabular-nums">
                      {stats.observedPct.toFixed(1)}%
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Observed match ({stats.matches}/{stats.evaluated})
                    </div>
                  </div>

                  <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-4 text-center">
                    <div
                      className={`font-mono text-2xl font-bold tabular-nums ${
                        netAdjusted >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {netAdjusted >= 0 ? '+' : ''}
                      {netAdjusted.toFixed(1)}%
                    </div>
                    <div className="text-xs text-indigo-300/80 mt-1">
                      Net signal vs 50% chance
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
                    <div className="font-mono text-2xl font-bold text-indigo-300 tabular-nums">
                      {stats.pValue < 0.0001 ? '<0.0001' : stats.pValue.toFixed(4)}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Exact binomial p-value
                    </div>
                  </div>

                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
                    <div className="font-mono text-2xl font-bold text-purple-300 tabular-nums">
                      #{stats.subjectRank} / 12
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {stats.actualSign
                        ? `Rank of ${stats.actualSign}`
                        : `Top: ${stats.guessedSign}`}
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                  {stats.actualSign ? (
                    <>
                      Against <span className="font-semibold text-white">{stats.actualSign}</span>, you matched{' '}
                      <span className="font-mono tabular-nums text-white">
                        {stats.matches} of {stats.evaluated}
                      </span>{' '}
                      traits ({stats.observedPct.toFixed(1)}%).{' '}
                      {isSignificant
                        ? 'That result clears the standard p < 0.05 threshold above random guessing.'
                        : 'With this sample, the match sits within the range expected from chance variation.'}
                    </>
                  ) : (
                    <>
                      No birthday entered — your top match is{' '}
                      <span className="font-semibold text-white">{stats.guessedSign}</span> at{' '}
                      <span className="font-mono tabular-nums text-white">
                        {stats.observedPct.toFixed(1)}%
                      </span>
                      . Remember that picking the highest-fitting of 12 signs inflates raw match %, so verifying against real birthdays in the Scoreboard above is the fairest test.
                    </>
                  )}
                </p>

                {/* Elemental Affinities Radar & Breakdown Chart (Fire, Earth, Air, Water) */}
                {stats.elementBreakdown && stats.elementBreakdown.length > 0 && (() => {
                  const byElement = new Map<ElementShare['element'], ElementShare>(
                    stats.elementBreakdown.map((e) => [e.element, e])
                  );
                  const orderedElements = ELEMENT_AXIS_ORDER
                    .map((name) => byElement.get(name))
                    .filter((item): item is ElementShare => Boolean(item));

                  const totalShare = orderedElements.reduce((s, e) => s + e.pct, 0) || 100;
                  const leadingShare = [...orderedElements].sort((a, b) => b.pct - a.pct)[0];
                  const leadingAffinity = [...orderedElements].sort(
                    (a, b) => b.avgMatchPct - a.avgMatchPct
                  )[0];
                  const leading =
                    chartView === 'radar' && radarMetric === 'affinity'
                      ? leadingAffinity
                      : leadingShare;

                  // Donut geometry
                  const donutRadius = 56;
                  const circumference = 2 * Math.PI * donutRadius;
                  let cumulative = 0;

                  // Radar geometry (4-axis diamond: Fire top, Earth right, Air bottom, Water left)
                  const radarSize = 260;
                  const cx = radarSize / 2;
                  const cy = radarSize / 2;
                  const maxR = 76;
                  const maxShareVal = Math.max(...orderedElements.map((e) => e.pct), 25);
                  const radarScaleMax =
                    radarMetric === 'affinity'
                      ? 100
                      : Math.min(100, Math.max(50, Math.ceil(maxShareVal / 10) * 10));
                  const baselineValue = radarMetric === 'affinity' ? 50 : 25;
                  const baselineFrac = Math.min(1, baselineValue / radarScaleMax);
                  const gridSteps = [0.25, 0.5, 0.75, 1];

                  const getAxisPoint = (idx: number, frac: number) => {
                    const angle = (idx * Math.PI) / 2 - Math.PI / 2;
                    const r = maxR * Math.max(0, Math.min(1, frac));
                    return {
                      x: cx + Math.cos(angle) * r,
                      y: cy + Math.sin(angle) * r,
                    };
                  };

                  const getValue = (item: ElementShare) =>
                    radarMetric === 'affinity' ? item.avgMatchPct : item.pct;

                  const polygonPoints = orderedElements
                    .map((item, idx) => {
                      const pt = getAxisPoint(idx, getValue(item) / radarScaleMax);
                      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                    })
                    .join(' ');

                  const baselinePolygonPoints = orderedElements
                    .map((_, idx) => {
                      const pt = getAxisPoint(idx, baselineFrac);
                      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                    })
                    .join(' ');

                  const activeDetail = hoveredElement ? byElement.get(hoveredElement) : null;

                  return (
                    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-400 font-bold">
                            Elemental Affinities
                          </div>
                          <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                            Fire, Earth, Air &amp; Water Profile
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {chartView === 'radar' && (
                            <div
                              className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-[11px] font-semibold"
                              role="group"
                              aria-label="Radar metric"
                            >
                              <button
                                type="button"
                                onClick={() => setRadarMetric('affinity')}
                                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                                  radarMetric === 'affinity'
                                    ? 'bg-indigo-600/30 text-indigo-200 border border-indigo-500/40'
                                    : 'text-slate-400 hover:text-white border border-transparent'
                                }`}
                              >
                                Match %
                              </button>
                              <button
                                type="button"
                                onClick={() => setRadarMetric('share')}
                                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                                  radarMetric === 'share'
                                    ? 'bg-indigo-600/30 text-indigo-200 border border-indigo-500/40'
                                    : 'text-slate-400 hover:text-white border border-transparent'
                                }`}
                              >
                                Share %
                              </button>
                            </div>
                          )}

                          <div
                            className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-[11px] font-semibold"
                            role="group"
                            aria-label="Chart view"
                          >
                            <button
                              type="button"
                              onClick={() => setChartView('radar')}
                              className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                chartView === 'radar'
                                  ? 'bg-slate-800 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              <Radar className="w-3.5 h-3.5" />
                              <span>Radar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setChartView('donut')}
                              className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                chartView === 'donut'
                                  ? 'bg-slate-800 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              <PieChart className="w-3.5 h-3.5" />
                              <span>Donut</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        {/* Inline SVG Radar or Donut Chart */}
                        <div className="md:col-span-5 flex flex-col items-center justify-center">
                          {chartView === 'radar' ? (
                            <>
                              <div className="relative w-full max-w-[260px] aspect-square">
                                <svg
                                  viewBox={`0 0 ${radarSize} ${radarSize}`}
                                  className="w-full h-full overflow-visible"
                                  role="img"
                                  aria-label={`Elemental affinity radar chart showing ${
                                    radarMetric === 'affinity'
                                      ? 'average trait match percentages'
                                      : 'normalized likelihood shares'
                                  } for Fire, Earth, Air, and Water`}
                                >
                                  <defs>
                                    <radialGradient id="elementRadarFill" cx="50%" cy="50%" r="55%">
                                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.48" />
                                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0.18" />
                                    </radialGradient>
                                  </defs>

                                  {/* Concentric diamond grid */}
                                  {gridSteps.map((step) => {
                                    const ringPoints = orderedElements
                                      .map((_, idx) => {
                                        const pt = getAxisPoint(idx, step);
                                        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                                      })
                                      .join(' ');
                                    return (
                                      <polygon
                                        key={step}
                                        points={ringPoints}
                                        fill={step === 1 ? '#0f172a' : 'none'}
                                        fillOpacity={step === 1 ? 0.55 : 0}
                                        stroke="#334155"
                                        strokeWidth={step === 1 ? 1.25 : 0.9}
                                      />
                                    );
                                  })}

                                  {/* Axis spokes */}
                                  {orderedElements.map((item, idx) => {
                                    const outer = getAxisPoint(idx, 1);
                                    return (
                                      <line
                                        key={item.element}
                                        x1={cx}
                                        y1={cy}
                                        x2={outer.x}
                                        y2={outer.y}
                                        stroke="#334155"
                                        strokeWidth="1"
                                      />
                                    );
                                  })}

                                  {/* Chance / Even-split baseline polygon */}
                                  <polygon
                                    points={baselinePolygonPoints}
                                    fill="none"
                                    stroke="#94a3b8"
                                    strokeOpacity="0.55"
                                    strokeWidth="1.2"
                                    strokeDasharray="4 4"
                                  />

                                  {/* Scale ticks along top-right diagonal (kept subtle) */}
                                  <text
                                    x={cx + 4}
                                    y={cy - maxR * baselineFrac + 3}
                                    className="fill-slate-400 font-mono text-[8.5px]"
                                  >
                                    {baselineValue}%
                                  </text>
                                  <text
                                    x={cx + 4}
                                    y={cy - maxR + 9}
                                    className="fill-slate-500 font-mono text-[8px]"
                                  >
                                    {radarScaleMax}%
                                  </text>

                                  {/* User affinity polygon */}
                                  <polygon
                                    points={polygonPoints}
                                    fill="url(#elementRadarFill)"
                                    stroke="#818cf8"
                                    strokeWidth="2.2"
                                    strokeLinejoin="round"
                                    className="transition-all duration-300"
                                  />

                                  {/* Element vertex dots and labels */}
                                  {orderedElements.map((item, idx) => {
                                    const value = getValue(item);
                                    const pt = getAxisPoint(idx, value / radarScaleMax);
                                    const labelPt = getAxisPoint(idx, 1.29);
                                    const isHovered = hoveredElement === item.element;
                                    const isLeading = leading.element === item.element;
                                    const textAnchor =
                                      idx === 1 ? 'start' : idx === 3 ? 'end' : 'middle';
                                    const labelYOffset = idx === 0 ? -4 : idx === 2 ? 4 : 0;

                                    return (
                                      <g
                                        key={item.element}
                                        className="cursor-pointer"
                                        onMouseEnter={() => setHoveredElement(item.element)}
                                        onMouseLeave={() => setHoveredElement(null)}
                                        onFocus={() => setHoveredElement(item.element)}
                                        onBlur={() => setHoveredElement(null)}
                                      >
                                        {/* Enlarged invisible hit area */}
                                        <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                                        {isHovered && (
                                          <circle
                                            cx={pt.x}
                                            cy={pt.y}
                                            r="9"
                                            fill={item.colorHex}
                                            fillOpacity="0.25"
                                          />
                                        )}
                                        <circle
                                          cx={pt.x}
                                          cy={pt.y}
                                          r={isHovered || isLeading ? 5.5 : 4.2}
                                          fill={item.colorHex}
                                          stroke="#020617"
                                          strokeWidth="1.8"
                                          className="transition-all duration-200"
                                        />
                                        <text
                                          x={labelPt.x + (idx === 1 ? -2 : idx === 3 ? 2 : 0)}
                                          y={labelPt.y + labelYOffset - 2}
                                          textAnchor={textAnchor}
                                          className={`text-[11px] font-bold transition-colors ${
                                            isHovered || isLeading ? 'fill-white' : 'fill-slate-300'
                                          }`}
                                        >
                                          {item.element}
                                        </text>
                                        <text
                                          x={labelPt.x + (idx === 1 ? -2 : idx === 3 ? 2 : 0)}
                                          y={labelPt.y + labelYOffset + 11}
                                          textAnchor={textAnchor}
                                          className="font-mono text-[10px] font-bold"
                                          style={{ fill: item.colorHex }}
                                        >
                                          {value.toFixed(radarMetric === 'affinity' ? 0 : 1)}%
                                        </text>
                                      </g>
                                    );
                                  })}
                                </svg>
                              </div>
                              <div className="mt-1 flex items-center justify-center gap-4 text-[11px] text-slate-400">
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="w-3 h-0.5 bg-indigo-400 inline-block" />
                                  Your profile
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="w-3 border-t border-dashed border-slate-400 inline-block" />
                                  {radarMetric === 'affinity'
                                    ? '50% chance baseline'
                                    : '25% even split'}
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="relative w-44 h-44 my-2">
                              <svg
                                viewBox="0 0 144 144"
                                className="w-full h-full -rotate-90"
                                role="img"
                                aria-label="Element distribution donut chart showing Fire, Earth, Air, and Water shares"
                              >
                                <circle
                                  cx="72"
                                  cy="72"
                                  r={donutRadius}
                                  fill="none"
                                  stroke="#1e293b"
                                  strokeWidth="18"
                                />
                                {orderedElements.map((item) => {
                                  const fraction = item.pct / totalShare;
                                  const dash = fraction * circumference;
                                  const offset = -cumulative * circumference;
                                  cumulative += fraction;
                                  const isHovered = hoveredElement === item.element;
                                  return (
                                    <circle
                                      key={item.element}
                                      cx="72"
                                      cy="72"
                                      r={donutRadius}
                                      fill="none"
                                      stroke={item.colorHex}
                                      strokeWidth={isHovered ? 22 : 18}
                                      strokeDasharray={`${dash} ${circumference}`}
                                      strokeDashoffset={offset}
                                      onMouseEnter={() => setHoveredElement(item.element)}
                                      onMouseLeave={() => setHoveredElement(null)}
                                      className="transition-all duration-300 cursor-pointer"
                                    />
                                  );
                                })}
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                                <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                                  {(activeDetail || leadingShare).element}
                                </span>
                                <span className="text-xl font-black font-mono tabular-nums text-white leading-tight">
                                  {(activeDetail || leadingShare).pct.toFixed(0)}%
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Horizontal Breakdown Bars */}
                        <div className="md:col-span-7 space-y-3">
                          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400 pb-0.5">
                            <span>Element</span>
                            <div className="flex items-center gap-3">
                              <span className="hidden sm:inline">Avg Match</span>
                              <span className="w-12 text-right">Share</span>
                            </div>
                          </div>
                          {orderedElements.map((item) => {
                            const isHovered = hoveredElement === item.element;
                            const isPrimary = leading.element === item.element;
                            const barWidth =
                              chartView === 'radar' && radarMetric === 'affinity'
                                ? item.avgMatchPct
                                : item.pct;
                            return (
                              <div
                                key={item.element}
                                onMouseEnter={() => setHoveredElement(item.element)}
                                onMouseLeave={() => setHoveredElement(null)}
                                className={`rounded-xl border p-3 transition-colors space-y-1.5 ${
                                  isHovered
                                    ? 'bg-slate-900 border-slate-600'
                                    : isPrimary
                                    ? 'bg-slate-900/60 border-slate-700/80'
                                    : 'bg-slate-900/30 border-slate-800/70'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                                  <div className="flex items-center gap-2 min-w-0">
                                    {getElementIcon(item.element)}
                                    <span className="font-bold text-slate-100">{item.element}</span>
                                    <span className="text-[11px] text-slate-500 truncate hidden sm:inline">
                                      {item.signs.join(', ')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums text-xs">
                                    <span
                                      className={`hidden sm:inline ${
                                        chartView === 'radar' && radarMetric === 'affinity'
                                          ? 'font-bold text-white'
                                          : 'text-slate-400'
                                      }`}
                                    >
                                      {item.avgMatchPct.toFixed(1)}%
                                    </span>
                                    <span
                                      className="font-bold w-12 text-right"
                                      style={{ color: item.colorHex }}
                                    >
                                      {item.pct.toFixed(1)}%
                                    </span>
                                  </div>
                                </div>
                                <div className="relative w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-300"
                                    style={{
                                      width: `${Math.min(100, Math.max(2, barWidth))}%`,
                                      backgroundColor: item.colorHex,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                          <p className="text-xs text-slate-400 pt-1">
                            Leading{' '}
                            {chartView === 'radar' && radarMetric === 'affinity'
                              ? 'trait affinity'
                              : 'likelihood share'}
                            :{' '}
                            <span className="font-bold text-white">{leading.element}</span> (
                            <span className="font-mono tabular-nums text-slate-200">
                              {leading.avgMatchPct.toFixed(1)}%
                            </span>{' '}
                            avg match,{' '}
                            <span className="font-mono tabular-nums text-indigo-300">
                              {leading.pct.toFixed(1)}%
                            </span>{' '}
                            share).
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Complete 12-Sign Ranking List */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400 pb-2 px-1">
                    <span>All 12 Zodiac Signs Ranked</span>
                    <span className="flex items-center gap-4 pr-1">
                      <span className="hidden md:inline w-12 text-right">Traits</span>
                      <span className="w-12 text-right">Likely</span>
                      <span className="w-11 text-right">Match</span>
                    </span>
                  </div>
                  {stats.rankings.map((r, idx) => {
                    const meta = ZODIAC_META[r.sign];
                    const isGuessed = r.sign === stats.guessedSign;
                    const isActual = Boolean(stats.actualSign && r.sign === stats.actualSign);
                    const isHighlighted = isGuessed || isActual;
                    return (
                      <div
                        key={r.sign}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs sm:text-sm transition ${
                          isHighlighted
                            ? 'bg-indigo-950/70 border-indigo-500/50 text-white'
                            : 'bg-slate-950/60 border-slate-800/80 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`w-6 text-center font-mono font-bold tabular-nums ${idx === 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                            #{idx + 1}
                          </span>
                          <span className="font-semibold truncate">
                            {meta?.symbol} {r.sign}
                          </span>
                          {isGuessed && (
                            <span className="text-xs text-purple-300 font-medium">· Guessed</span>
                          )}
                          {isActual && (
                            <span className="text-xs text-emerald-400 font-medium">· Real sign</span>
                          )}
                        </div>

                        <div className="flex items-center gap-4 shrink-0 font-mono">
                          <div className="w-24 sm:w-36 bg-slate-800 h-2 rounded-full overflow-hidden hidden sm:block">
                            <div
                              className={`h-full rounded-full ${
                                isHighlighted
                                  ? 'bg-gradient-to-r from-indigo-500 to-purple-400'
                                  : 'bg-slate-600'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(2, r.likelihoodPct))}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-400 hidden md:inline w-12 text-right tabular-nums">
                            {r.matches}/{r.evaluated}
                          </span>
                          <span className={`text-right w-12 text-xs font-bold tabular-nums ${idx === 0 ? 'text-emerald-400' : 'text-indigo-300'}`}>
                            {r.likelihoodPct.toFixed(1)}%
                          </span>
                          <span className="text-right w-11 text-xs font-semibold text-slate-300 tabular-nums">
                            {r.pct.toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 leading-relaxed max-w-2xl">
                  How balancing works: There are {QUESTIONS.length} questions — 12 signs with 3 trait types each (Action, Mindset, Social). Option A and Option B are balanced so every default Zodiac sign contains 17–18 Option A traits (47.2%–50.0%), eliminating left-choice or right-choice bias. Each pair of signs differs on at least 5 traits, ensuring every sign can uniquely reach a 100% match. Likelihood shares use a normalized distribution summing to 100% across all 12 signs (and across Fire, Earth, Air, and Water above).
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
