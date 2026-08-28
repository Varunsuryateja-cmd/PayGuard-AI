import React, { useState } from 'react';
import Navbar from './components/Navbar';
import FileUploader from './components/FileUploader';
import StatsDashboard from './components/StatsDashboard';
import PaymentTable from './components/PaymentTable';
import PaymentModal from './components/PaymentModal';
import ErrorAlert from './components/ErrorAlert';

const BACKEND_URL = 'https://backend-six-zeta-mr4di9cauq.vercel.app/';

export default function App() {
  const [auditData, setAuditData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Upload and audit user-provided CSV
  const handleFileUpload = async (file) => {
    setIsLoading(true);
    setErrorMessage(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${BACKEND_URL}/api/audit`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Failed to process file' }));
        throw new Error(errorData.detail || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      setAuditData(data);
    } catch (err) {
      console.error('Audit Error:', err);
      setErrorMessage(
        err.message || 'Unable to connect to PayGuard audit server. Please ensure the backend is running.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Load built-in 20-employee demo batch
  const handleLoadDemo = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`${BACKEND_URL}/api/audit-demo`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Failed to load demo data' }));
        throw new Error(errorData.detail || `Server error ${response.status}`);
      }

      const data = await response.json();
      setAuditData(data);
    } catch (err) {
      console.error('Demo Load Error:', err);
      setErrorMessage(
        err.message || 'Failed to load demo payroll dataset. Please verify backend is running.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Download sample CSV template
  const handleDownloadSample = () => {
    window.open(`${BACKEND_URL}/api/sample-csv`, '_blank');
  };

  const handleReset = () => {
    setAuditData(null);
    setErrorMessage(null);
    setSelectedRecord(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#12161C] text-[#E6E9EE] selection:bg-[#C9A227] selection:text-[#12161C]">
      {/* Top Navigation */}
      <Navbar
        onReset={handleReset}
        onLoadDemo={handleLoadDemo}
        hasData={!!auditData}
        isLoading={isLoading}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error notification banner */}
        <ErrorAlert error={errorMessage} onClose={() => setErrorMessage(null)} />

        {/* View 1: Upload View */}
        {!auditData ? (
          <FileUploader
            onFileUpload={handleFileUpload}
            onLoadDemo={handleLoadDemo}
            onDownloadSample={handleDownloadSample}
            isLoading={isLoading}
          />
        ) : (
          /* View 2: Audit Dashboard & Results View */
          <div className="space-y-6">
            {/* KPI Dashboard */}
            <StatsDashboard
              summary={auditData.summary}
              filename={auditData.filename}
            />

            {/* Non-fatal CSV Warnings if any */}
            {auditData.errors && auditData.errors.length > 0 && (
              <div className="p-3 bg-[#1B2129] border border-[#C9A227] rounded-sm text-xs font-mono text-[#C9A227] flex items-start gap-2">
                <span className="font-bold">[AUDIT NOTICE]</span>
                <div>
                  {auditData.errors.map((e, idx) => (
                    <div key={idx}>{e}</div>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Payments Table */}
            <PaymentTable
              records={auditData.records}
              onSelectRecord={(record) => setSelectedRecord(record)}
            />
          </div>
        )}
      </main>

      {/* Detailed Modal / Inspection Drawer */}
      {selectedRecord && (
        <PaymentModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-[#2A3038] bg-[#12161C] py-6 text-center text-xs font-mono text-[#9AA3AF]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>PayGuard AI • Ledger & Ink-Stamp Audit Terminal</span>
          <span className="text-[#677180]">Pre-Disbursement Payroll Verification • Synthetic Mode</span>
        </div>
      </footer>
    </div>
  );
}
