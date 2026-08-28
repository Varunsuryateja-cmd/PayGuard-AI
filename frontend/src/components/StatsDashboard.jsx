import React from 'react';
import { BookOpen, Users, DollarSign, Files, Activity, UserX, AlertOctagon, CheckSquare } from 'lucide-react';

export default function StatsDashboard({ summary, filename }) {
  if (!summary) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const safePct = summary.total_payments > 0 
    ? Math.round((summary.safe_payments / summary.total_payments) * 100)
    : 0;

  const flaggedPct = summary.total_payments > 0 
    ? Math.round((summary.flagged_payments / summary.total_payments) * 100)
    : 0;

  return (
    <div className="space-y-6 mb-8">
      {/* File & Batch Meta Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#2A3038]">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#E6E9EE] tracking-tight flex items-center gap-2">
            Batch Audit Ledger
            <span className="text-xs font-normal text-[#9AA3AF] font-mono px-2 py-0.5 rounded-sm bg-[#1B2129] border border-[#2A3038]">
              {filename}
            </span>
          </h2>
          <p className="text-xs text-[#9AA3AF] font-sans">Pre-payment risk assessment and anomaly tally</p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-[#9AA3AF]">Batch Status:</span>
          {summary.flagged_payments === 0 ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#5DA67D] bg-[rgba(63,120,89,0.12)] px-2.5 py-1 rounded-sm border border-[#3F7859]">
              <CheckSquare className="w-3.5 h-3.5" />
              VERIFIED FOR DISBURSEMENT
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#DF6358] bg-[rgba(184,67,58,0.14)] px-2.5 py-1 rounded-sm border border-[#B8433A]">
              <AlertOctagon className="w-3.5 h-3.5" />
              REVIEW REQUIRED BEFORE PAYMENT
            </span>
          )}
        </div>
      </div>

      {/* 4 Main Summary Cards (Flat Panels) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Payments */}
        <div className="bg-[#1B2129] border border-[#2A3038] rounded-sm p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-[#9AA3AF] uppercase tracking-wider">Total Payments</span>
            <div className="w-7 h-7 rounded-sm bg-[#12161C] border border-[#2A3038] flex items-center justify-center text-[#9AA3AF]">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-mono font-bold text-[#E6E9EE]">
              {summary.total_payments}
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-[#9AA3AF] font-mono">
              <span>Total Volume:</span>
              <span className="text-[#E6E9EE] font-semibold">{formatCurrency(summary.total_amount)}</span>
            </div>
          </div>
        </div>

        {/* Safe Payments */}
        <div className="bg-[#1B2129] border border-[#2A3038] rounded-sm p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-[#9AA3AF] uppercase tracking-wider">Safe Payments</span>
            <div className="w-7 h-7 rounded-sm bg-[#12161C] border border-[#2A3038] flex items-center justify-center text-[#5DA67D]">
              <CheckSquare className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-2xl sm:text-3xl font-bold text-[#5DA67D]">
                {summary.safe_payments}
              </span>
              <span className="text-xs text-[#5DA67D]/80">({safePct}%)</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-[#9AA3AF] font-mono">
              <span>Verified Amount:</span>
              <span className="text-[#5DA67D] font-semibold">{formatCurrency(summary.safe_amount)}</span>
            </div>
          </div>
        </div>

        {/* Payments Needing Review (With Thin Brass-Gold Top Border ONLY) */}
        <div className="bg-[#1B2129] border border-[#2A3038] border-t-2 border-t-[#C9A227] rounded-sm p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-[#9AA3AF] uppercase tracking-wider">Needs Review</span>
            <div className="w-7 h-7 rounded-sm bg-[#12161C] border border-[#2A3038] flex items-center justify-center text-[#DF6358]">
              <AlertOctagon className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2 font-mono">
              <span className={`text-2xl sm:text-3xl font-bold ${summary.flagged_payments > 0 ? 'text-[#DF6358]' : 'text-[#E6E9EE]'}`}>
                {summary.flagged_payments}
              </span>
              {summary.flagged_payments > 0 && (
                <span className="text-xs text-[#DF6358]/80">({flaggedPct}%)</span>
              )}
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-[#9AA3AF] font-mono">
              <span>Flagged Entries:</span>
              <span className="text-[#DF6358] font-semibold">{summary.flagged_payments} issues</span>
            </div>
          </div>
        </div>

        {/* Total Amount Needing Review */}
        <div className="bg-[#1B2129] border border-[#2A3038] rounded-sm p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-[#9AA3AF] uppercase tracking-wider">Amount Needing Review</span>
            <div className="w-7 h-7 rounded-sm bg-[#12161C] border border-[#2A3038] flex items-center justify-center text-[#C9A227]">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <div className={`text-2xl sm:text-3xl font-mono font-bold ${summary.flagged_amount > 0 ? 'text-[#DF6358]' : 'text-[#E6E9EE]'}`}>
              {formatCurrency(summary.flagged_amount)}
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-[#9AA3AF] font-mono">
              <span>Discrepancy Ratio:</span>
              <span className="text-[#DF6358] font-semibold">
                {summary.total_amount > 0 ? `${Math.round((summary.flagged_amount / summary.total_amount) * 100)}% of total` : '$0'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Flag Breakdown Summary Row */}
      {summary.flag_breakdown && summary.flagged_payments > 0 && (
        <div className="bg-[#1B2129] border border-[#2A3038] rounded-sm p-3 px-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <span className="text-[#9AA3AF] font-medium uppercase tracking-wider text-[11px]">Audit Exceptions Breakdown:</span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#12161C] border border-[#2A3038] text-[#E6E9EE]">
              <Files className="w-3 h-3 text-[#C9A227]" />
              <strong className="text-[#C9A227]">{summary.flag_breakdown.duplicates}</strong> Duplicates
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#12161C] border border-[#2A3038] text-[#E6E9EE]">
              <Activity className="w-3 h-3 text-[#C9A227]" />
              <strong className="text-[#C9A227]">{summary.flag_breakdown.salary_anomalies}</strong> Salary Variances
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#12161C] border border-[#2A3038] text-[#E6E9EE]">
              <UserX className="w-3 h-3 text-[#C9A227]" />
              <strong className="text-[#C9A227]">{summary.flag_breakdown.inactive_employees}</strong> Inactive Staff
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
