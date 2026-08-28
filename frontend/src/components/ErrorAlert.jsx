import React from 'react';
import { AlertOctagon, X } from 'lucide-react';

export default function ErrorAlert({ error, onClose }) {
  if (!error) return null;

  return (
    <div className="rounded-sm bg-[#1B2129] border border-[#B8433A] p-4 mb-6">
      <div className="flex items-start gap-3">
        <div className="p-1 rounded-sm bg-[#12161C] border border-[#B8433A] text-[#DF6358] mt-0.5">
          <AlertOctagon className="w-4 h-4" />
        </div>
        <div className="flex-1 font-mono">
          <h3 className="text-xs font-bold text-[#DF6358] uppercase tracking-wider">CSV Audit Error</h3>
          <p className="text-xs text-[#E6E9EE] mt-1 leading-relaxed whitespace-pre-line">{error}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-sm hover:bg-[#12161C] text-[#9AA3AF] hover:text-[#E6E9EE] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
