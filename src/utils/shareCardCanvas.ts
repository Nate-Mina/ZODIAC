import { ZODIAC_META } from '../data/zodiacData';
import { SignRanking } from '../types';

export interface ShareCardOptions {
  guessedSign: string;
  actualSign: string | null;
  topPct: number;
  answeredCount: number;
  totalQuestions: number;
  rankings: SignRanking[];
  subjectName?: string;
}

/**
 * Draws a dark slate & indigo/purple result card onto an HTML canvas
 * and returns a downloadable PNG.
 */
export function renderResultCardCanvas(opts: ShareCardOptions): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const width = 1080;
  const height = 1350;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const meta = ZODIAC_META[opts.guessedSign] || ZODIAC_META.Aries;
  const indigo = '#818cf8';
  const purple = '#c084fc';
  const emerald = '#34d399';
  const light = '#f1f5f9';
  const muted = '#94a3b8';
  const hairline = 'rgba(148, 163, 184, 0.2)';

  // Base slate-950 canvas
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, width, height);

  // Indigo / purple ambient glow
  const gradTop = ctx.createRadialGradient(width / 2, 380, 20, width / 2, 380, 480);
  gradTop.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
  gradTop.addColorStop(0.55, 'rgba(168, 85, 247, 0.08)');
  gradTop.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = gradTop;
  ctx.fillRect(0, 0, width, height);

  // Border frame
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, width - 128, height - 128);

  // Gradient circle badge behind symbol
  const badgeGrad = ctx.createLinearGradient(width / 2 - 110, 280, width / 2 + 110, 500);
  badgeGrad.addColorStop(0, '#4f46e5');
  badgeGrad.addColorStop(1, '#9333ea');
  ctx.save();
  ctx.fillStyle = badgeGrad;
  ctx.beginPath();
  ctx.arc(width / 2, 410, 128, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Top kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = indigo;
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const kicker = opts.subjectName
    ? `ZODIAC SIGN GUESSER  ·  ${opts.subjectName.toUpperCase()}`
    : 'ZODIAC SIGN GUESSER  ·  QUIZ RESULT';
  ctx.fillText(kicker, width / 2, 148);

  // Subtitle
  ctx.fillStyle = muted;
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Based on ${opts.answeredCount} of ${opts.totalQuestions} everyday choices`,
    width / 2,
    194
  );

  // Zodiac symbol
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 132px Georgia, serif';
  ctx.fillText(meta.symbol, width / 2, 456);

  // Guessed sign title
  ctx.fillStyle = light;
  ctx.font = '800 96px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(meta.name, width / 2, 650);

  // Meta line
  ctx.fillStyle = meta.elementHex || indigo;
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${meta.element} Sign  ·  Ruled by ${meta.ruler}  ·  ${meta.dates}`, width / 2, 712);

  // Tagline
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`“${meta.tagline}”`, width / 2, 780);

  // Hairline divider
  ctx.strokeStyle = hairline;
  ctx.beginPath();
  ctx.moveTo(160, 840);
  ctx.lineTo(width - 160, 840);
  ctx.stroke();

  // Primary fit metric
  ctx.fillStyle = emerald;
  ctx.font = '700 68px "JetBrains Mono", monospace';
  ctx.fillText(`${opts.topPct.toFixed(0)}%`, width / 2, 938);

  ctx.fillStyle = muted;
  ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TRAIT ALIGNMENT', width / 2, 978);

  // Verification line
  if (opts.actualSign) {
    const isHit = opts.actualSign.toLowerCase() === opts.guessedSign.toLowerCase();
    const actualRank = opts.rankings.findIndex((r) => r.sign === opts.actualSign) + 1;
    ctx.fillStyle = isHit ? emerald : purple;
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      isHit
        ? `Exact match with real sign: ${opts.actualSign}`
        : `Real sign: ${opts.actualSign} (ranked #${actualRank} of 12)`,
      width / 2,
      1044
    );
  } else {
    ctx.fillStyle = muted;
    ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Traits: ${meta.traits.join('  ·  ')}`, width / 2, 1044);
  }

  // Top 3 breakdown
  const startY = 1134;
  const top3 = opts.rankings.slice(0, 3);
  const rowWidth = 640;
  const startX = (width - rowWidth) / 2;

  top3.forEach((entry, idx) => {
    const y = startY + idx * 48;
    ctx.fillStyle = idx === 0 ? light : muted;
    ctx.font = `${idx === 0 ? '700' : '500'} 24px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(`#${idx + 1}  ${entry.sign}`, startX, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = idx === 0 ? emerald : muted;
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText(`${entry.pct.toFixed(0)}%`, startX + rowWidth, y);
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b';
  ctx.font = '500 19px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Balanced ${opts.totalQuestions}-trait quiz · No birthday required`, width / 2, 1296);

  return canvas;
}

export function downloadResultCardPng(opts: ShareCardOptions): void {
  const canvas = renderResultCardCanvas(opts);
  const link = document.createElement('a');
  link.download = `zodiac-guess-${opts.guessedSign.toLowerCase()}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
