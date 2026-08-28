import React, { useState, useRef } from 'react';
import { Receipt, Files, Activity, UserX, Download, FileSpreadsheet } from 'lucide-react';

export default function FileUploader({ onFileUpload, onLoadDemo, onDownloadSample, isLoading }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.csv') || file.type === 'text/csv' || file.type === 'application/vnd.ms-excel') {
        onFileUpload(file);
      } else {
        alert('Please upload a valid .csv file');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileUpload(e.target.files[0]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      {/* Hero Intro */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#1B2129] border border-[#2A3038] text-[#C9A227] text-xs font-mono font-semibold uppercase tracking-wider mb-4">
          <Receipt className="w-3.5 h-3.5 text-[#C9A227]" />
          Pre-Disbursement Audit Verification
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#E6E9EE] tracking-tight">
          Audit Payroll Batches Before Disbursement
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#9AA3AF] max-w-2xl mx-auto font-sans leading-relaxed">
          Verify payroll records against base salary schedules, active employment registers, and batch duplicate ledgers prior to bank release.
        </p>
      </div>

      {/* Upload Box (Ledger Perforated Panel) */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
        className={`relative group cursor-pointer border-2 rounded-sm p-8 sm:p-12 text-center transition-colors duration-150 ${
          isDragOver
            ? 'border-[#C9A227] bg-[#222A35]'
            : 'border-dashed border-[#2A3038] bg-[#1B2129] hover:border-[#3A424D] hover:bg-[#202731]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="hidden"
          disabled={isLoading}
        />

        <div className="flex flex-col items-center justify-center">
          <div className={`w-14 h-14 rounded-sm flex items-center justify-center mb-4 border border-[#2A3038] bg-[#12161C] text-[#C9A227]`}>
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-[#C9A227] border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Receipt className="w-7 h-7 text-[#C9A227]" />
            )}
          </div>

          <h3 className="text-base font-serif font-semibold text-[#E6E9EE] mb-1">
            {isLoading ? 'Verifying Payroll Ledger...' : 'Drop payroll CSV here or click to browse'}
          </h3>
          <p className="text-xs font-mono text-[#9AA3AF] max-w-md">
            Accepted columns: employee_id, employee_name, department, employment_status, normal_salary, payment_amount.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              disabled={isLoading}
              className="px-4 py-2 text-xs font-mono font-semibold rounded-sm bg-[#C9A227] hover:bg-[#D8B238] text-[#12161C] transition-colors disabled:opacity-50"
            >
              Select CSV File
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLoadDemo();
              }}
              disabled={isLoading}
              className="px-4 py-2 text-xs font-mono font-medium rounded-sm bg-[#12161C] hover:bg-[#161B22] text-[#C9A227] border border-[#2A3038] hover:border-[#C9A227]/50 transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Receipt className="w-3.5 h-3.5" />
              Load 20-Employee Demo Batch
            </button>
          </div>
        </div>
      </div>

      {/* Rules Checked Info Panels */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Rule 1: Duplicate */}
        <div className="bg-[#1B2129] border border-[#2A3038] rounded-sm p-4 flex items-start gap-3">
          <div className="p-2 rounded-sm bg-[#12161C] border border-[#2A3038] text-[#9AA3AF] shrink-0">
            <Files className="w-4 h-4 text-[#C9A227]" />
          </div>
          <div>
            <h4 className="text-xs font-serif font-bold text-[#E6E9EE] uppercase tracking-wider">Duplicate Check</h4>
            <p className="text-xs text-[#9AA3AF] mt-1 font-sans">Flags duplicate payment entries for the same employee within the pay period.</p>
          </div>
        </div>

        {/* Rule 2: Salary Anomaly */}
        <div className="bg-[#1B2129] border border-[#2A3038] rounded-sm p-4 flex items-start gap-3">
          <div className="p-2 rounded-sm bg-[#12161C] border border-[#2A3038] text-[#9AA3AF] shrink-0">
            <Activity className="w-4 h-4 text-[#C9A227]" />
          </div>
          <div>
            <h4 className="text-xs font-serif font-bold text-[#E6E9EE] uppercase tracking-wider">Salary Variance</h4>
            <p className="text-xs text-[#9AA3AF] mt-1 font-sans">Flags payments deviating by &gt;30% from the employee base salary record.</p>
          </div>
        </div>

        {/* Rule 3: Inactive Employee */}
        <div className="bg-[#1B2129] border border-[#2A3038] rounded-sm p-4 flex items-start gap-3">
          <div className="p-2 rounded-sm bg-[#12161C] border border-[#2A3038] text-[#9AA3AF] shrink-0">
            <UserX className="w-4 h-4 text-[#C9A227]" />
          </div>
          <div>
            <h4 className="text-xs font-serif font-bold text-[#E6E9EE] uppercase tracking-wider">Inactive Staff</h4>
            <p className="text-xs text-[#9AA3AF] mt-1 font-sans">Halts disbursements addressed to terminated, resigned, or offboarded staff.</p>
          </div>
        </div>
      </div>

      {/* Download Sample CSV Link */}
      <div className="mt-6 text-center">
        <button
          onClick={onDownloadSample}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9AA3AF] hover:text-[#C9A227] transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Download sample_payroll.csv (includes synthetic audit test cases)
        </button>
      </div>
    </div>
  );
}
