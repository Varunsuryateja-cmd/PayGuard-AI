import React, { useState, useMemo } from 'react';
import { 
  CheckSquare, 
  AlertOctagon, 
  Search, 
  FileSearch, 
  Filter, 
  Files, 
  Activity, 
  UserX 
} from 'lucide-react';

export default function PaymentTable({ records, onSelectRecord }) {
  const [filterStatus, setFilterStatus] = useState('ALL'); // 'ALL' | 'NEEDS_REVIEW' | 'SAFE'
  const [searchQuery, setSearchQuery] = useState('');

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(val || 0);
  };

  // Filter and search
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      // Status filter
      if (filterStatus !== 'ALL' && r.status !== filterStatus) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = r.employee_name.toLowerCase().includes(query);
        const matchesId = r.employee_id.toLowerCase().includes(query);
        const matchesDept = r.department.toLowerCase().includes(query);
        const matchesStatus = r.employment_status.toLowerCase().includes(query);
        const matchesFlags = r.flags.some((f) => f.toLowerCase().includes(query));
        return matchesName || matchesId || matchesDept || matchesStatus || matchesFlags;
      }

      return true;
    });
  }, [records, filterStatus, searchQuery]);

  const totalCount = records.length;
  const needsReviewCount = records.filter((r) => r.status === 'NEEDS_REVIEW').length;
  const safeCount = records.filter((r) => r.status === 'SAFE').length;

  // Deterministic subtle rotation between -3.5deg and +3.5deg
  const getStampRotation = (index, empId) => {
    const charCode = empId ? empId.charCodeAt(empId.length - 1) : 0;
    const rotations = [-2.5, 1.8, -1.2, 2.4, -3.0, 1.2, -1.8, 2.9, -0.8, 1.5];
    return rotations[(index + charCode) % rotations.length];
  };

  return (
    <div className="bg-[#1B2129] border border-[#2A3038] rounded-sm overflow-hidden shadow-none">
      {/* Control Bar: Tabs & Search */}
      <div className="p-4 sm:p-5 border-b border-[#2A3038] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#161B22]">
        {/* Status Filter Tabs (Terminal Style) */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-sm text-xs font-mono font-semibold transition-colors border ${
              filterStatus === 'ALL'
                ? 'bg-[#1B2129] text-[#E6E9EE] border-[#C9A227]'
                : 'bg-transparent text-[#9AA3AF] border-transparent hover:text-[#E6E9EE] hover:bg-[#1B2129]'
            }`}
          >
            ALL ENTRIES ({totalCount})
          </button>
          <button
            onClick={() => setFilterStatus('NEEDS_REVIEW')}
            className={`px-3 py-1.5 rounded-sm text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors border ${
              filterStatus === 'NEEDS_REVIEW'
                ? 'bg-[#1B2129] text-[#DF6358] border-[#B8433A]'
                : 'bg-transparent text-[#DF6358]/80 border-transparent hover:text-[#DF6358] hover:bg-[#1B2129]'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            NEEDS REVIEW ({needsReviewCount})
          </button>
          <button
            onClick={() => setFilterStatus('SAFE')}
            className={`px-3 py-1.5 rounded-sm text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors border ${
              filterStatus === 'SAFE'
                ? 'bg-[#1B2129] text-[#5DA67D] border-[#3F7859]'
                : 'bg-transparent text-[#5DA67D]/80 border-transparent hover:text-[#5DA67D] hover:bg-[#1B2129]'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            SAFE ({safeCount})
          </button>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#9AA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search ledger (Name, ID, Dept)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs font-mono bg-[#12161C] border border-[#2A3038] rounded-sm text-[#E6E9EE] placeholder-[#677180] focus:outline-none focus:border-[#C9A227]"
            />
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#12161C] border-b border-[#2A3038] text-[#9AA3AF] font-mono font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4 w-12 text-center">#</th>
              <th className="py-3 px-4">Audit Status</th>
              <th className="py-3 px-4">Employee</th>
              <th className="py-3 px-4">Dept / Period</th>
              <th className="py-3 px-4 text-right">Normal Salary</th>
              <th className="py-3 px-4 text-right">Payment Amount</th>
              <th className="py-3 px-4">Audit Findings / Variance Reason</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="bg-[#1B2129]">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-12 text-center text-[#9AA3AF]">
                  <div className="flex flex-col items-center justify-center">
                    <Filter className="w-7 h-7 text-[#677180] mb-2" />
                    <p className="text-sm font-serif font-medium text-[#E6E9EE]">No ledger entries match query criteria.</p>
                    <button
                      onClick={() => { setFilterStatus('ALL'); setSearchQuery(''); }}
                      className="mt-2 text-xs font-mono text-[#C9A227] hover:underline"
                    >
                      Clear search filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredRecords.map((record, index) => {
                const isFlagged = record.status === 'NEEDS_REVIEW';
                const hasVariance = Math.abs(record.variance_amount) > 0.01;
                const isPositiveVariance = record.variance_amount > 0;
                const rotation = getStampRotation(index, record.employee_id);

                return (
                  <tr
                    key={record.id}
                    onClick={() => onSelectRecord(record)}
                    className="table-ledger-row group cursor-pointer transition-colors duration-100"
                  >
                    {/* Row Index */}
                    <td className="py-3 px-4 text-center text-[#677180] font-mono text-[11px]">
                      {record.row_number}
                    </td>

                    {/* Ink-Stamp Status Badge */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div
                        style={{ '--stamp-rotation': `${rotation}deg` }}
                        className={`stamp-badge ${
                          isFlagged ? 'stamp-review' : 'stamp-safe'
                        }`}
                      >
                        {isFlagged ? '[ NEEDS REVIEW ]' : '[ SAFE ]'}
                      </div>
                    </td>

                    {/* Employee info */}
                    <td className="py-3 px-4">
                      <div className="font-serif font-semibold text-[#E6E9EE] group-hover:text-white flex items-center gap-1.5">
                        {record.employee_name}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 font-mono text-[11px]">
                        <span className="text-[#9AA3AF]">{record.employee_id}</span>
                        {record.employment_status !== 'ACTIVE' && (
                          <span className="px-1.5 py-0.2 rounded-sm text-[10px] font-bold bg-[#12161C] text-[#DF6358] border border-[#B8433A] uppercase">
                            {record.employment_status}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Dept & Period */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="text-[#E6E9EE] font-sans">{record.department}</div>
                      <div className="text-[11px] text-[#9AA3AF] font-mono">{record.pay_period}</div>
                    </td>

                    {/* Normal Salary */}
                    <td className="py-3 px-4 text-right font-mono text-[#9AA3AF] whitespace-nowrap">
                      {formatCurrency(record.normal_salary)}
                    </td>

                    {/* Payment Amount */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className={`font-mono font-bold ${
                        isFlagged && hasVariance ? (isPositiveVariance ? 'text-[#DF6358]' : 'text-[#DF6358]') : 'text-[#E6E9EE]'
                      }`}>
                        {formatCurrency(record.payment_amount)}
                      </div>
                      {hasVariance && (
                        <div className="text-[10px] font-mono text-[#DF6358]/90">
                          {isPositiveVariance ? '+' : ''}{record.variance_percentage}%
                        </div>
                      )}
                    </td>

                    {/* Flags / Audit Notes */}
                    <td className="py-3 px-4 max-w-xs sm:max-w-sm">
                      {isFlagged ? (
                        <div className="space-y-1">
                          {record.flags.map((flag, i) => (
                            <div
                              key={i}
                              className="text-[11px] font-mono leading-tight text-[#DF6358] bg-[#12161C] border border-[#B8433A]/40 rounded-sm px-2 py-1 flex items-start gap-1.5"
                            >
                              <AlertOctagon className="w-3 h-3 text-[#DF6358] shrink-0 mt-0.5" />
                              <span>{flag}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] font-mono text-[#5DA67D] flex items-center gap-1">
                          <CheckSquare className="w-3.5 h-3.5 text-[#5DA67D]" />
                          Base salary verified
                        </span>
                      )}
                    </td>

                    {/* Action Button */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectRecord(record);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-mono font-medium bg-[#12161C] group-hover:bg-[#222A35] text-[#9AA3AF] hover:text-[#E6E9EE] border border-[#2A3038] hover:border-[#C9A227]/60 transition-colors"
                      >
                        <FileSearch className="w-3.5 h-3.5 text-[#9AA3AF] group-hover:text-[#C9A227]" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer Summary */}
      <div className="p-3.5 bg-[#161B22] border-t border-[#2A3038] flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#9AA3AF] gap-2">
        <span>
          Ledger contains <strong>{filteredRecords.length}</strong> of <strong>{records.length}</strong> entries
        </span>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3F7859]"></span>
            Safe: {safeCount}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B8433A]"></span>
            Needs Review: {needsReviewCount}
          </span>
        </div>
      </div>
    </div>
  );
}
