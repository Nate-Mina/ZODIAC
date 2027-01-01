import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_SNIPPET } from '../services/googleForms';

interface GoogleFormsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleFormsModal: React.FC<GoogleFormsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">
              Google Forms &amp; Sheets Script
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Paste this Apps Script into a linked Google Sheet to score responses automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Google Forms dialog"
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-[11px] font-mono text-slate-300 max-h-72 overflow-auto leading-relaxed">
          {GOOGLE_APPS_SCRIPT_SNIPPET}
        </pre>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCopyScript}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied script' : 'Copy script'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
