import React, { useEffect } from 'react';
import { 
  X, 
  AlertOctagon, 
  CheckSquare, 
  Files, 
  Activity, 
  UserX, 
  Copy, 
  BookOpen 
} from 'lucide-react';

export default function PaymentModal({ record, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!record) return null;

  const isFlagged = record.status === 'NEEDS_REVIEW';

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(val || 0);
  };

  const copyDetails = () => {
    const text = `PAYGUARD AUDIT LEDGER ENTRY:
Employee: ${record.employee_name} (${record.employee_id})
Department: ${record.department}
Status: ${record.status}
Period: ${record.pay_period}
Normal Base Salary: ${formatCurrency(record.normal_salary)}
Payment Amount: ${formatCurrency(record.payment_amount)}
Variance: ${record.variance_amount >= 0 ? '+' : ''}${formatCurrency(record.variance_amount)} (${record.variance_percentage}%)
Audit Flags:
${record.flags.map((f, i) => `[${i + 1}] ${f}`).join('\n') || 'None (Verified Safe)'}`;

    navigator.clipboard.writeText(text);
    alert('Audit report copied to clipboard.');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#12161C]/90 flex items-center justify-center p-4">
      <div 
        className="relative w-full max-w-2xl bg-[#1B2129] border border-[#2A3038] rounded-sm shadow-none overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[#2A3038] bg-[#161B22] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div
                style={{ '--stamp-rotation': isFlagged ? '-2.5deg' : '2deg' }}
                className={`stamp-badge ${
                  isFlagged ? 'stamp-review' : 'stamp-safe'
                }`}
              >
                {isFlagged ? '[ NEEDS REVIEW ]' : '[ SAFE ]'}
              </div>
              <span className="text-xs text-[#9AA3AF] font-mono">Row #{record.row_number}</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#E6E9EE] tracking-tight">
              {record.employee_name}
            </h2>
            <p className="text-xs text-[#9AA3AF] font-mono mt-0.5">
              ID: {record.employee_id} • Dept: {record.department} • Status: {record.employment_status}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-sm bg-[#12161C] hover:bg-[#222A35] text-[#9AA3AF] hover:text-[#E6E9EE] border border-[#2A3038] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Flagged Reasons Callout */}
          {isFlagged ? (
            <div className="rounded-sm bg-[#12161C] border border-[#B8433A] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#DF6358] uppercase tracking-wider">
                <AlertOctagon className="w-4 h-4 text-[#DF6358]" />
                Audit Discrepancy Flags ({record.flags.length})
              </div>
              <div className="space-y-2">
                {record.flags.map((flag, index) => (
                  <div 
                    key={index}
                    className="p-2.5 rounded-sm bg-[#1B2129] border border-[#2A3038] text-xs font-mono text-[#DF6358] leading-relaxed flex items-start gap-2"
                  >
                    <span className="font-bold text-[#DF6358] shrink-0">[{index + 1}]</span>
                    <span>{flag}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-sm bg-[#12161C] border border-[#3F7859] p-4 flex items-center gap-3">
              <div className="p-1.5 rounded-sm bg-[#1B2129] text-[#5DA67D] border border-[#3F7859]">
                <CheckSquare className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-mono font-bold text-[#5DA67D] uppercase tracking-wider">Audit Check Passed</h4>
                <p className="text-xs font-mono text-[#9AA3AF] mt-0.5">
                  Payment amount matches expected base salary with no duplicate records and verified active employment.
                </p>
              </div>
            </div>
          )}

          {/* Financial Breakdown Card */}
          <div className="bg-[#12161C] border border-[#2A3038] rounded-sm p-4">
            <h4 className="text-xs font-mono font-bold text-[#9AA3AF] uppercase tracking-wider mb-3">
              Salary vs. Disbursement Analysis
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-sm bg-[#1B2129] border border-[#2A3038]">
                <span className="text-[11px] font-mono text-[#9AA3AF] block mb-1">Standard Base Salary</span>
                <span className="text-base font-bold font-mono text-[#E6E9EE]">
                  {formatCurrency(record.normal_salary)}
                </span>
              </div>

              <div className="p-3 rounded-sm bg-[#1B2129] border border-[#2A3038]">
                <span className="text-[11px] font-mono text-[#9AA3AF] block mb-1">Disbursement Amount</span>
                <span className={`text-base font-bold font-mono ${
                  isFlagged && Math.abs(record.variance_amount) > 0.01
                    ? 'text-[#DF6358]'
                    : 'text-[#5DA67D]'
                }`}>
                  {formatCurrency(record.payment_amount)}
                </span>
              </div>

              <div className="p-3 rounded-sm bg-[#1B2129] border border-[#2A3038]">
                <span className="text-[11px] font-mono text-[#9AA3AF] block mb-1">Audit Variance</span>
                <div className={`text-base font-bold font-mono ${
                  record.variance_amount === 0
                    ? 'text-[#9AA3AF]'
                    : 'text-[#DF6358]'
                }`}>
                  {record.variance_amount > 0 ? '+' : ''}{formatCurrency(record.variance_amount)}
                </div>
                <span className="text-[10px] text-[#9AA3AF] font-mono block">
                  ({record.variance_percentage > 0 ? '+' : ''}{record.variance_percentage}%)
                </span>
              </div>
            </div>
          </div>

          {/* Audit Rules Evaluation Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold text-[#9AA3AF] uppercase tracking-wider">
              Verification Checkpoints
            </h4>
            
            <div className="space-y-2 text-xs font-mono">
              {/* Checkpoint 1 */}
              <div className="p-3 rounded-sm bg-[#12161C] border border-[#2A3038] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {record.flags.some(f => f.includes('Duplicate')) ? (
                    <AlertOctagon className="w-4 h-4 text-[#DF6358]" />
                  ) : (
                    <CheckSquare className="w-4 h-4 text-[#5DA67D]" />
                  )}
                  <span className="text-[#E6E9EE]">Duplicate Check (Employee ID + Period)</span>
                </div>
                <span className={`font-semibold ${
                  record.flags.some(f => f.includes('Duplicate')) ? 'text-[#DF6358]' : 'text-[#5DA67D]'
                }`}>
                  {record.flags.some(f => f.includes('Duplicate')) ? 'DUPLICATE ENTRY' : 'PASSED (SINGLE RECORD)'}
                </span>
              </div>

              {/* Checkpoint 2 */}
              <div className="p-3 rounded-sm bg-[#12161C] border border-[#2A3038] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {record.flags.some(f => f.includes('Payment') && (f.includes('High') || f.includes('Low') || f.includes('Negative'))) ? (
                    <AlertOctagon className="w-4 h-4 text-[#DF6358]" />
                  ) : (
                    <CheckSquare className="w-4 h-4 text-[#5DA67D]" />
                  )}
                  <span className="text-[#E6E9EE]">Salary Deviation Check (&plusmn;30% Threshold)</span>
                </div>
                <span className={`font-semibold ${
                  record.flags.some(f => f.includes('High') || f.includes('Low')) ? 'text-[#DF6358]' : 'text-[#5DA67D]'
                }`}>
                  {record.flags.some(f => f.includes('High') || f.includes('Low')) ? 'DEVIATION FLAGGED' : 'PASSED (WITHIN RANGE)'}
                </span>
              </div>

              {/* Checkpoint 3 */}
              <div className="p-3 rounded-sm bg-[#12161C] border border-[#2A3038] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {record.flags.some(f => f.includes('Inactive') || f.includes('Terminated')) ? (
                    <AlertOctagon className="w-4 h-4 text-[#DF6358]" />
                  ) : (
                    <CheckSquare className="w-4 h-4 text-[#5DA67D]" />
                  )}
                  <span className="text-[#E6E9EE]">Employment Status Eligibility</span>
                </div>
                <span className={`font-semibold ${
                  record.employment_status !== 'ACTIVE' ? 'text-[#DF6358]' : 'text-[#5DA67D]'
                }`}>
                  {record.employment_status}
                </span>
              </div>
            </div>
          </div>

          {/* Record Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded-sm bg-[#12161C] border border-[#2A3038]">
              <span className="text-[10px] text-[#9AA3AF] block">Pay Period</span>
              <span className="font-semibold text-[#E6E9EE]">{record.pay_period}</span>
            </div>
            <div className="p-2.5 rounded-sm bg-[#12161C] border border-[#2A3038]">
              <span className="text-[10px] text-[#9AA3AF] block">Payment Date</span>
              <span className="font-semibold text-[#E6E9EE]">{record.payment_date || 'N/A'}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#12161C] border border-[#2A3038]">
              <span className="text-[10px] text-[#9AA3AF] block">Department</span>
              <span className="font-semibold text-[#E6E9EE]">{record.department}</span>
            </div>
            <div className="p-2.5 rounded-sm bg-[#12161C] border border-[#2A3038]">
              <span className="text-[10px] text-[#9AA3AF] block">Record Identifier</span>
              <span className="font-semibold text-[#E6E9EE]">{record.id}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#161B22] border-t border-[#2A3038] flex items-center justify-between gap-3">
          <button
            onClick={copyDetails}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-medium rounded-sm bg-[#12161C] hover:bg-[#1B2129] text-[#9AA3AF] hover:text-[#E6E9EE] border border-[#2A3038] transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Audit Report
          </button>
          
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-mono font-bold rounded-sm bg-[#C9A227] hover:bg-[#D8B238] text-[#12161C] transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
