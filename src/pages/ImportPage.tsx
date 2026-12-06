import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileArchive,
  FileText,
  Info,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useAppHooks';
import { AppLayout } from '../components/layout/AppLayout';
import { groupLensService } from '../services/groupLensService';
import { ImportRecord } from '../types/domain';
import {
  formatBytes,
  formatTimestamp,
  validateWhatsAppExportFile,
} from '../utils/formatters';

interface SelectedFileMeta {
  name: string;
  size: number;
  format: 'txt' | 'zip';
}

const IMPORT_STAGES = [
  'Validating export container...',
  'Extracting member attribution lines...',
  'Indexing PDFs, media, documents, and URLs...',
  'Finalizing simulated workspace index...',
];

export const ImportPage: React.FC = () => {
  useDocumentTitle('Import Export — GroupLens');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<SelectedFileMeta | null>(
    null
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const [isSimulating, setIsSimulating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [completedRecord, setCompletedRecord] = useState<ImportRecord | null>(
    null
  );

  const [history, setHistory] = useState<ImportRecord[]>(() =>
    groupLensService.getInitialImportHistory()
  );

  useEffect(() => {
    if (!isSimulating || !selectedFile) return;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + 10);
        setStageIndex(
          next < 30 ? 0 : next < 60 ? 1 : next < 90 ? 2 : 3
        );

        if (next >= 100) {
          window.clearInterval(timer);
          const result = groupLensService.createSimulatedImportRecord(
            selectedFile
          );
          setIsSimulating(false);
          if (result.ok && result.record) {
            setCompletedRecord(result.record);
            setHistory((prevHist) => [result.record!, ...prevHist]);
          } else {
            setValidationError(
              result.error ?? 'Simulated import encountered a validation error.'
            );
          }
        }
        return next;
      });
    }, 220);

    return () => window.clearInterval(timer);
  }, [isSimulating, selectedFile]);

  const processCandidateFile = (candidate: { name: string; size: number }) => {
    setCompletedRecord(null);
    setProgress(0);
    const check = validateWhatsAppExportFile(candidate);
    if (!check.valid || !check.format) {
      setSelectedFile(null);
      setValidationError(check.error ?? 'Invalid export file.');
      return;
    }
    setValidationError(null);
    setSelectedFile({
      name: candidate.name,
      size: candidate.size,
      format: check.format,
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processCandidateFile({ name: file.name, size: file.size });
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processCandidateFile({ name: file.name, size: file.size });
    }
  };

  const handleLoadSample = () => {
    processCandidateFile({
      name: 'WhatsApp Chat with Design Systems Guild.zip',
      size: 18_450_000,
    });
  };

  const handleTestInvalid = () => {
    processCandidateFile({
      name: 'screenshot_invalid.png',
      size: 420_000,
    });
  };

  const handleStartSimulation = () => {
    if (!selectedFile || isSimulating) return;
    setCompletedRecord(null);
    setValidationError(null);
    setProgress(5);
    setStageIndex(0);
    setIsSimulating(true);
  };

  return (
    <AppLayout
      title="Import WhatsApp Export"
      breadcrumb="Workspace / Export Simulation"
    >
      <div className="space-y-8">
        {/* Explicit Simulation Disclosure */}
        <div
          role="note"
          className="rounded-2xl border border-[#DCEBFF] bg-white p-5 flex items-start gap-3.5"
        >
          <Info className="w-5 h-5 text-[#2675E8] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-[#123B75]">
              Frontend Export Simulation Mode
            </p>
            <p className="text-[#52647B] leading-relaxed">
              Actual WhatsApp `.txt`/`.zip` file parsing and persistent database
              uploads are not implemented yet—they will connect to the Java
              Spring Boot + PostgreSQL backend. Only upload authorized exports
              you are permitted to organize.
            </p>
          </div>
        </div>

        {/* Upload + Selected Info Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Drag and Drop Zone */}
          <section className="lg:col-span-7 rounded-2xl border border-[#DCEBFF] bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#123B75]">
                Upload Authorized Export
              </h2>
              <span className="text-xs font-medium text-[#52647B]">
                Accepted: .txt, .zip (max 50 MB)
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
                isDragging
                  ? 'border-[#2675E8] bg-[#DCEBFF]/40'
                  : 'border-[#DCEBFF] bg-[#F4F8FF] hover:border-[#65B5FF]'
              }`}
            >
              <UploadCloud
                className="w-10 h-10 text-[#2675E8] mx-auto mb-3"
                aria-hidden="true"
              />
              <p className="text-base font-bold text-[#172B4D]">
                Drag and drop your WhatsApp export file here
              </p>
              <p className="text-xs sm:text-sm text-[#52647B] mt-1">
                Supports exported chat transcripts (.txt) or media archives
                (.zip)
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.zip"
                onChange={handleFileInput}
                className="sr-only"
                aria-label="Choose WhatsApp export file"
              />

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl bg-[#2675E8] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#123B75] transition-colors"
                >
                  Choose File
                </button>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="rounded-xl border border-[#DCEBFF] bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#123B75] hover:border-[#2675E8] transition-colors"
                >
                  Load Sample Export (.zip)
                </button>
                <button
                  type="button"
                  onClick={handleTestInvalid}
                  className="rounded-xl border border-[#DCEBFF] bg-white px-4 py-2.5 text-xs font-semibold text-[#52647B] hover:text-[#172B4D] transition-colors"
                >
                  Test Error State
                </button>
              </div>
            </div>

            {validationError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-sm text-red-800"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">File Validation Failed</p>
                  <p className="text-xs mt-0.5">{validationError}</p>
                </div>
              </div>
            )}
          </section>

          {/* Selected File Details & Progress Simulation */}
          <section className="lg:col-span-5 rounded-2xl border border-[#DCEBFF] bg-white p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#123B75]">
              Selected File & Simulation
            </h2>

            {!selectedFile ? (
              <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-8 text-center space-y-2">
                <FileArchive className="w-8 h-8 text-[#52647B] mx-auto" />
                <p className="text-sm font-semibold text-[#172B4D]">
                  No export file selected yet
                </p>
                <p className="text-xs text-[#52647B]">
                  Choose a .txt or .zip file or click “Load Sample Export” to
                  inspect the simulated indexing flow.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {selectedFile.format === 'zip' ? (
                      <FileArchive className="w-5 h-5 text-[#2675E8] shrink-0 mt-0.5" />
                    ) : (
                      <FileText className="w-5 h-5 text-[#2675E8] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#172B4D] truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-[#52647B] tabular-nums mt-0.5">
                        {formatBytes(selectedFile.size)} · Format:{' '}
                        {selectedFile.format.toUpperCase()} · Validated
                      </p>
                    </div>
                  </div>
                  {!isSimulating && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setCompletedRecord(null);
                        setProgress(0);
                      }}
                      aria-label="Remove selected file"
                      className="text-[#52647B] hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {isSimulating && (
                  <div className="space-y-2" aria-live="polite">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#123B75]">
                      <span className="inline-flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        {IMPORT_STAGES[stageIndex]}
                      </span>
                      <span className="tabular-nums">{progress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#DCEBFF] overflow-hidden">
                      <div
                        className="h-full bg-[#2675E8] transition-all duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {completedRecord && (
                  <div className="rounded-xl border border-[#DCEBFF] bg-[#F4F8FF] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#123B75]">
                      <CheckCircle2 className="w-4 h-4 text-[#2675E8]" />
                      <span>Simulated Import Complete</span>
                    </div>
                    <p className="text-xs text-[#52647B] tabular-nums">
                      Parsed {completedRecord.messagesParsed} messages ·
                      Detected {completedRecord.membersDetected} members ·
                      Extracted {completedRecord.itemsExtracted} shared assets
                    </p>
                    <Link
                      to="/discover"
                      className="inline-block text-xs font-semibold text-[#2675E8] hover:underline pt-1"
                    >
                      Explore Discovery Workspace
                    </Link>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleStartSimulation}
                  disabled={isSimulating}
                  className="w-full rounded-xl bg-[#2675E8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#123B75] disabled:opacity-60 transition-colors"
                >
                  {isSimulating
                    ? 'Simulating Import...'
                    : 'Run Simulated Import'}
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Import History Table */}
        <section className="rounded-2xl border border-[#DCEBFF] bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-[#DCEBFF] flex items-center justify-between">
            <h2 className="text-base font-bold text-[#123B75]">
              Import History
            </h2>
            <span className="text-xs font-semibold text-[#52647B] tabular-nums">
              {history.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCEBFF] bg-[#F4F8FF] text-xs font-semibold text-[#52647B]">
                  <th className="py-3 px-6">Export File</th>
                  <th className="py-3 px-4">Group</th>
                  <th className="py-3 px-4 text-right">Messages</th>
                  <th className="py-3 px-4 text-right">Assets</th>
                  <th className="py-3 px-4 text-right">Size</th>
                  <th className="py-3 px-6 text-right">Imported</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCEBFF] text-sm">
                {history.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F4F8FF]/60">
                    <td className="py-3.5 px-6 font-semibold text-[#172B4D]">
                      {rec.filename}
                    </td>
                    <td className="py-3.5 px-4 text-[#52647B]">
                      {rec.groupName}
                    </td>
                    <td className="py-3.5 px-4 text-right text-[#172B4D] tabular-nums">
                      {rec.messagesParsed.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right text-[#2675E8] font-semibold tabular-nums">
                      {rec.itemsExtracted}
                    </td>
                    <td className="py-3.5 px-4 text-right text-[#52647B] tabular-nums">
                      {rec.fileSizeLabel}
                    </td>
                    <td className="py-3.5 px-6 text-right text-xs text-[#52647B] tabular-nums whitespace-nowrap">
                      {formatTimestamp(rec.importedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppLayout>
  );
};
