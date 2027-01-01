import React, { useState } from 'react';
import { X, Copy, Check, Send, MessageCircle, Share2 } from 'lucide-react';
import { QUESTIONS } from '../data/zodiacData';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectId: string;
  birthDate: string;
  subjectName?: string;
  calculatedSign?: string | null;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  subjectId,
  subjectName,
  calculatedSign,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const baseUrl = window.location.origin + window.location.pathname;
  const params = new URLSearchParams();
  if (subjectId) params.set('subjectId', subjectId);
  if (subjectName) params.set('name', subjectName);
  const shareUrl = `${baseUrl}?${params.toString()}`;

  const shareText = calculatedSign
    ? `Zodiac Sign Guesser predicted ${calculatedSign} for me from ${QUESTIONS.length} balanced everyday choices. Try it without entering your birthday!`
    : `Take this ${QUESTIONS.length}-question Zodiac quiz about ${subjectName || subjectId || 'me'} and see which sign it guesses!`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFacebookShare = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
      'facebook-share-dialog',
      'width=626,height=436'
    );
  };

  const handleMessengerShare = () => {
    window.open(`fb-messenger://share/?link=${encodeURIComponent(shareUrl)}&app_id=966242223397117`, '_blank');
  };

  const handleWhatsAppShare = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`, '_blank');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Zodiac Sign Guesser', text: shareText, url: shareUrl });
      } catch {
        handleCopy();
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">Share &amp; Invite Friends</h3>
            <p className="text-xs text-slate-400 mt-1">
              Friends opening this link can take the quiz blind for {subjectName || subjectId || 'this profile'}.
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

        <div className="space-y-1.5">
          <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Direct link</label>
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
          <button
            type="button"
            onClick={handleFacebookShare}
            className="py-2.5 px-3 bg-[#1877F2] hover:bg-[#1877F2]/90 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Facebook</span>
          </button>
          <button
            type="button"
            onClick={handleMessengerShare}
            className="py-2.5 px-3 bg-[#0084FF] hover:bg-[#0084FF]/90 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Messenger</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="py-2.5 px-3 bg-[#25D366] hover:bg-[#25D366]/90 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>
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
