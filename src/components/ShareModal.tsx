import React, { useEffect, useRef, useState } from 'react';
import { X, Copy, Check, Send, MessageCircle, Share2, Download, Users, Sparkles } from 'lucide-react';
import { QUESTIONS, ZODIAC_META } from '../data/zodiacData';
import { SignRanking } from '../types';
import { downloadResultCardPng, renderResultCardCanvas } from '../utils/shareCardCanvas';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectId: string;
  birthDate: string;
  subjectName?: string;
  calculatedSign?: string | null;
  actualSign?: string | null;
  topPct?: number;
  answeredCount?: number;
  rankings?: SignRanking[];
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  subjectId,
  subjectName,
  calculatedSign,
  actualSign = null,
  topPct = 0,
  answeredCount = 0,
  rankings = [],
}) => {
  const [copied, setCopied] = useState(false);
  const [shareMode, setShareMode] = useState<'invite' | 'result'>('invite');
  const [downloaded, setDownloaded] = useState(false);
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  const hasResult = Boolean(calculatedSign && rankings.length > 0);

  useEffect(() => {
    if (isOpen && hasResult && shareMode === 'result' && previewRef.current) {
      const rendered = renderResultCardCanvas({
        guessedSign: calculatedSign as string,
        actualSign,
        topPct,
        answeredCount,
        totalQuestions: QUESTIONS.length,
        rankings,
        subjectName: subjectName?.trim() || undefined,
      });
      const ctx = previewRef.current.getContext('2d');
      if (ctx) {
        previewRef.current.width = 270;
        previewRef.current.height = 338;
        ctx.clearRect(0, 0, 270, 338);
        ctx.drawImage(rendered, 0, 0, 270, 338);
      }
    }
  }, [isOpen, hasResult, shareMode, calculatedSign, actualSign, topPct, answeredCount, rankings, subjectName]);

  useEffect(() => {
    if (isOpen && hasResult) {
      setShareMode('result');
    } else if (isOpen) {
      setShareMode('invite');
    }
  }, [isOpen, hasResult]);

  if (!isOpen) return null;

  const baseUrl = window.location.origin + window.location.pathname;
  const params = new URLSearchParams();
  if (subjectId) params.set('subjectId', subjectId);
  if (subjectName) params.set('name', subjectName);
  const shareUrl = `${baseUrl}?${params.toString()}`;

  const guessedMeta = calculatedSign ? ZODIAC_META[calculatedSign] : null;
  const shareText =
    shareMode === 'result' && calculatedSign
      ? `Zodiac Sign Guesser predicted ${calculatedSign} ${guessedMeta?.symbol || ''} (${topPct.toFixed(0)}% match) for me from ${QUESTIONS.length} balanced questions. Can it guess yours?`
      : `Rate ${subjectName || subjectId || 'me'} on this blind ${QUESTIONS.length}-question Zodiac quiz and see which sign your answers guess!`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCard = () => {
    if (!calculatedSign) return;
    downloadResultCardPng({
      guessedSign: calculatedSign,
      actualSign,
      topPct,
      answeredCount,
      totalQuestions: QUESTIONS.length,
      rankings,
      subjectName: subjectName?.trim() || undefined,
    });
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2200);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Zodiac Sign Guesser', text: shareText, url: shareUrl });
      } catch {
        handleCopyMessage();
      }
    } else {
      handleCopyMessage();
    }
  };

  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl
  )}&quote=${encodeURIComponent(shareText)}`;
  const messengerHref = `fb-messenger://share/?link=${encodeURIComponent(
    shareUrl
  )}&app_id=966242223397117`;
  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${shareText}\n${shareUrl}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 my-auto">
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Share &amp; Challenge Friends</h3>
            <p className="text-xs text-slate-400 mt-1">
              {shareMode === 'result'
                ? 'Share your guess card or challenge friends to beat the quiz blind.'
                : `Friends opening this link can take the quiz blind for ${subjectName || subjectId || 'this profile'}.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Toggle when a result exists */}
        {hasResult && (
          <div className="grid grid-cols-2 gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setShareMode('result')}
              className={`py-2 px-3 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                shareMode === 'result'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Share My Result</span>
            </button>
            <button
              type="button"
              onClick={() => setShareMode('invite')}
              className={`py-2 px-3 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                shareMode === 'invite'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Blind Peer Invite</span>
            </button>
          </div>
        )}

        {/* Live Result Card Thumbnail Preview */}
        {hasResult && shareMode === 'result' && (
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950/70 border border-indigo-500/25 rounded-xl p-3.5">
            <canvas
              ref={previewRef}
              className="w-[108px] h-[135px] rounded-lg border border-slate-800 shadow-lg shrink-0"
              aria-label="Preview of downloadable result card"
            />
            <div className="space-y-2 text-center sm:text-left min-w-0">
              <div className="text-sm font-bold text-white">
                {guessedMeta?.symbol} {calculatedSign} · {topPct.toFixed(0)}% match
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Download a crisp portrait PNG card to post directly to stories or group chats.
              </p>
              <button
                type="button"
                onClick={handleDownloadCard}
                className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                <span>{downloaded ? 'Saved PNG' : 'Download PNG Card'}</span>
              </button>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            {shareMode === 'result' ? 'Quiz challenge link' : 'Direct peer invite link'}
          </label>
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-1.5">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="bg-transparent text-xs font-mono text-slate-200 w-full focus:outline-none px-2"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={facebookHref}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 bg-[#1877F2] hover:bg-[#1877F2]/90 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Facebook</span>
          </a>
          <a
            href={messengerHref}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 bg-[#0084FF] hover:bg-[#0084FF]/90 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Messenger</span>
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 bg-[#25D366] hover:bg-[#25D366]/90 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleNativeShare}
            className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>More options</span>
          </button>
        </div>
      </div>
    </div>
  );
};
