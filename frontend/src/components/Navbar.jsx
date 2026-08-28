import React from 'react';
import { Stamp, BookOpen, RefreshCw, Receipt } from 'lucide-react';

export default function Navbar({ onReset, onLoadDemo, hasData, isLoading }) {
  return (
    <header className="border-b border-[#2A3038] bg-[#12161C] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-sm bg-[#1B2129] border border-[#2A3038] flex items-center justify-center text-[#C9A227]">
              <Stamp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-serif font-bold tracking-tight text-[#E6E9EE]">
                  PayGuard <span className="text-[#C9A227] font-sans font-bold">AI</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider bg-[#1B2129] text-[#C9A227] border border-[#2A3038] rounded-sm">
                  Audit Terminal
                </span>
              </div>
              <p className="text-xs text-[#9AA3AF] font-sans">Pre-Payment Payroll Control-Room Ledger</p>
            </div>
          </div>

          {/* Quick Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onLoadDemo}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono font-medium rounded-sm bg-[#1B2129] hover:bg-[#222A35] text-[#C9A227] border border-[#2A3038] hover:border-[#C9A227]/60 transition-colors disabled:opacity-50"
              title="Load the 20-employee test payroll CSV"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Load Demo Batch</span>
            </button>

            {hasData && (
              <button
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium rounded-sm bg-[#1B2129] hover:bg-[#222A35] text-[#9AA3AF] hover:text-[#E6E9EE] transition-colors border border-[#2A3038]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#9AA3AF]" />
                <span>New Batch</span>
              </button>
            )}

            {/* Backend status indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#1B2129] border border-[#2A3038] text-[11px] font-mono text-[#9AA3AF]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3F7859]"></span>
              <span>Ledger Active</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
