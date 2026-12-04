import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { extractResumeFile } from '../../lib/resume/import/docx-extractor';
import { extractFromPastedText } from '../../lib/resume/import/text-extractor';
import {
  parseExtractedResume,
  ParsedResumeImport,
} from '../../lib/resume/import/resume-parser';
import {
  hasExistingResumeContent,
  ImportMode,
} from '../../lib/resume/import/resume-merger';
import { ResumeData } from '../../lib/resume/types';
import { ImportFailureCode } from '../../lib/resume/import/import-types';
import { ImportReview } from './ImportReview';
import {
  Upload,
  FileText,
  FileSpreadsheet,
  FileCode2,
  X,
  Loader2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  ClipboardPaste,
} from 'lucide-react';

interface ImportResumeDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

type ImportStepState =
  | 'ready'
  | 'reading'
  | 'extracting'
  | 'reviewing'
  | 'complete'
  | 'error';

type ReadyInputMode = 'file' | 'paste';

export const ImportResumeDialog: React.FC<ImportResumeDialogProps> = ({
  isOpen,
  onClose,
}) => {
  const resume = useResumeStore((s) => s.resume);
  const importResumeData = useResumeStore((s) => s.importResumeData);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<ImportStepState>('ready');
  const [inputMode, setInputMode] = useState<ReadyInputMode>('file');
  const [pastedText, setPastedText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [progressStage, setProgressStage] = useState<'reading' | 'ocr' | 'parsing'>('reading');
  const [progressMessage, setProgressMessage] = useState('');
  const [parsedResult, setParsedResult] = useState<ParsedResumeImport | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [errorCode, setErrorCode] = useState<ImportFailureCode | ''>('');

  const resetDialogState = useCallback(() => {
    setStep('ready');
    setIsDragging(false);
    setSelectedFileName('');
    setProgressStage('reading');
    setProgressMessage('');
    setParsedResult(null);
    setErrorMessage('');
    setErrorCode('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleClose = useCallback(() => {
    setInputMode('file');
    setPastedText('');
    resetDialogState();
    onClose();
  }, [onClose, resetDialogState]);

  const isBusy = step === 'reading' || step === 'extracting';

  useEffect(() => {
    if (!isOpen || isBusy) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBusy, handleClose]);

  if (!isOpen) return null;

  const hasExisting = hasExistingResumeContent(resume);

  const finalizeExtractionToReview = async (
    extraction: Awaited<ReturnType<typeof extractResumeFile>>
  ) => {
    if (!extraction.success) {
      setErrorCode(extraction.errorCode || 'EXTRACTION_FAILED');
      setErrorMessage(
        extraction.errorMessage ||
          'Unable to extract text from the selected document.'
      );
      setStep('error');
      return;
    }

    setStep('extracting');
    setProgressStage('parsing');
    setProgressMessage('Mapping contact details, sections, and dates...');
    await new Promise((r) => setTimeout(r, 60));

    const parsed = parseExtractedResume(extraction);

    if (!parsed.isResume || parsed.failureCode === 'NOT_A_RESUME') {
      setErrorCode('NOT_A_RESUME');
      setErrorMessage(
        parsed.rejectionReason ||
          'This document does not appear to be a resume (NOT_A_RESUME). Please upload a CV or resume rather than an invoice, receipt, or unrelated document.'
      );
      setStep('error');
      return;
    }

    const hasAnyField =
      Boolean(
        parsed.data.personal.fullName ||
          parsed.data.personal.email ||
          parsed.data.personal.phone ||
          parsed.data.summary ||
          (parsed.data.personal.customLinks?.length || 0) > 0
      ) ||
      parsed.data.experience.length > 0 ||
      parsed.data.education.length > 0 ||
      parsed.data.skills.length > 0 ||
      parsed.data.languages.length > 0 ||
      parsed.data.projects.length > 0 ||
      parsed.data.certifications.length > 0;

    if (!hasAnyField && parsed.rawText.trim().length < 25) {
      setErrorCode('EXTRACTION_FAILED');
      setErrorMessage(
        'No recognizable resume text or fields could be extracted. Please try another PDF, Word (.docx), Markdown (.md), or Text (.txt) resume.'
      );
      setStep('error');
      return;
    }

    setParsedResult(parsed);
    setStep('reviewing');
  };

  const processFile = async (file: File) => {
    setSelectedFileName(file.name);
    setErrorMessage('');
    setStep('reading');
    setProgressStage('reading');
    setProgressMessage(`Reading document "${file.name}"...`);

    // Allow React to paint the "Reading document" state before CPU-intensive parsing
    await new Promise((r) => setTimeout(r, 60));

    const extraction = await extractResumeFile(file, {
      onProgress: (prog) => {
        setProgressStage(prog.stage);
        setProgressMessage(prog.message);
      },
    });

    await finalizeExtractionToReview(extraction);
  };

  const handleProcessPastedText = async () => {
    const trimmed = pastedText.trim();
    if (trimmed.length < 20) {
      setSelectedFileName('Pasted Resume');
      setErrorMessage(
        'Please paste your resume text or Markdown content (at least a few lines) before parsing.'
      );
      setStep('error');
      return;
    }

    setSelectedFileName('Pasted Resume');
    setErrorMessage('');
    setStep('reading');
    setProgressStage('reading');
    setProgressMessage('Analyzing pasted resume text...');

    await new Promise((r) => setTimeout(r, 50));
    const extraction = extractFromPastedText(trimmed);
    await finalizeExtractionToReview(extraction);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleConfirmImport = (
    reviewedData: ResumeData,
    mode: ImportMode,
    overwritePersonalInMerge: boolean
  ) => {
    importResumeData(reviewedData, mode, {
      overwritePersonal: overwritePersonalInMerge,
    });
    setStep('complete');
    setTimeout(() => {
      handleClose();
    }, 350);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-resume-dialog-title"
      data-testid="import-resume-dialog"
      onClick={() => {
        if (!isBusy) handleClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] shadow-2xl flex flex-col overflow-hidden ${
          step === 'reviewing'
            ? 'max-w-4xl h-[88vh]'
            : 'max-w-xl max-h-[90vh]'
        }`}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white dark:bg-[#121A2E] border-b border-[#E5E7EB] dark:border-[#243049] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="import-resume-dialog-title"
              className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]"
            >
              {step === 'reviewing'
                ? 'Review & Edit Extracted Resume Information'
                : 'Import Existing Resume'}
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
              {step === 'reviewing'
                ? 'Verify extracted fields, make any adjustments, and confirm to populate your new resume.'
                : 'Upload PDF (text or image/scanned), Word (.docx), Markdown (.md), or Text (.txt) to auto-fill.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Import Resume Dialog"
            className="p-2 text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#18223A] rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Ready to Upload or Paste */}
        {step === 'ready' && (
          <div className="p-6 space-y-5 overflow-y-auto studio-scroll">
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.md,.markdown,.txt,.text,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/markdown,text/plain"
              onChange={handleFileInputChange}
              data-testid="import-file-input"
              className="sr-only"
            />

            {/* Input Method Switcher */}
            <div
              role="tablist"
              aria-label="Import input method"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#18223A]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'file'}
                data-testid="import-tab-upload-file"
                onClick={() => setInputMode('file')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  inputMode === 'file'
                    ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === 'paste'}
                data-testid="import-tab-paste-text"
                onClick={() => setInputMode('paste')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  inputMode === 'paste'
                    ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Paste Text / Markdown</span>
              </button>
            </div>

            {inputMode === 'file' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(false);
                }}
                onDrop={handleDrop}
                className={`p-8 rounded-2xl border border-dashed text-center transition-colors space-y-4 ${
                  isDragging
                    ? 'border-[#3B5BDB] dark:border-[#748FFC] bg-[#3B5BDB]/5 dark:bg-[#748FFC]/10'
                    : 'border-slate-300 dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#0B1020]/60 hover:border-slate-400 dark:hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-center gap-2.5">
                  <div
                    title="PDF (.pdf)"
                    className="w-10 h-10 rounded-xl bg-white dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049] shadow-2xs flex items-center justify-center text-[#E03131] dark:text-[#FF6B6B]"
                  >
                    <FileText className="w-5 h-5" />
                  </div>
                  <div
                    title="Word (.docx)"
                    className="w-10 h-10 rounded-xl bg-white dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049] shadow-2xs flex items-center justify-center text-[#3B5BDB] dark:text-[#748FFC]"
                  >
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div
                    title="Markdown (.md) & Text (.txt)"
                    className="w-10 h-10 rounded-xl bg-white dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049] shadow-2xs flex items-center justify-center text-[#12B886] dark:text-[#38D9A9]"
                  >
                    <FileCode2 className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    Drag and drop your resume here
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    PDF (.pdf) · Word (.docx) · Markdown (.md) · Text (.txt) · Max{' '}
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      10 MB
                    </span>
                  </p>
                  <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]/80">
                    Scanned or image-only PDFs are automatically processed with local browser OCR.
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="browse-resume-files-button"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Browse Files</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label
                  htmlFor="paste-resume-textarea"
                  className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
                >
                  Paste your existing resume in Markdown or plain text:
                </label>
                <textarea
                  id="paste-resume-textarea"
                  data-testid="paste-resume-textarea"
                  rows={9}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={`# Jane Doe\nSenior Product Engineer | jane@example.com | +1 555 234 5678 | Austin, TX\nGitHub: https://github.com/janedoe\n\n## Experience\nStaff Engineer | Acme Cloud | 2022 - Present\n- Built high-throughput data pipelines...`}
                  className="w-full px-3.5 py-2.5 text-xs font-mono border border-[#E5E7EB] dark:border-[#243049] rounded-xl bg-[#FAFAF7] dark:bg-[#0B1020] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] focus:bg-white dark:focus:bg-[#121A2E] transition-colors"
                />
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => void handleProcessPastedText()}
                    data-testid="parse-pasted-resume-button"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span>Parse &amp; Review Resume</span>
                  </button>
                </div>
              </div>
            )}

            {/* Privacy & Local Processing Notice */}
            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#243049] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5" />
              <div className="text-xs text-[#475569] dark:text-[#CBD5E1] space-y-0.5">
                <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  100% Browser-Side Processing
                </p>
                <p>
                  Your document is parsed directly in your browser without uploading to external servers.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 2 & 3: Reading Document / OCR / Extracting Information */}
        {(step === 'reading' || step === 'extracting') && (
          <div
            data-testid="import-loading-state"
            className="p-10 text-center space-y-4"
          >
            <Loader2 className="w-8 h-8 text-[#3B5BDB] dark:text-[#748FFC] animate-spin mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {progressStage === 'ocr'
                  ? `Scanning "${selectedFileName}" with Local OCR...`
                  : step === 'reading'
                    ? `Reading document "${selectedFileName}"...`
                    : 'Extracting resume sections and normalizing dates...'}
              </p>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                {progressMessage ||
                  (step === 'reading'
                    ? 'Reconstructing page text and reading order locally in your browser.'
                    : 'Mapping contact details, links, work history, education, skills, and languages.')}
              </p>
            </div>
          </div>
        )}

        {/* Step 4: Reviewing Extracted Data */}
        {step === 'reviewing' && parsedResult && (
          <ImportReview
            parsedImport={parsedResult}
            hasExistingData={hasExisting}
            onConfirmImport={handleConfirmImport}
            onCancel={handleClose}
          />
        )}

        {/* Step 5: Import Complete */}
        {step === 'complete' && (
          <div className="p-10 text-center space-y-3">
            <CheckCircle2 className="w-9 h-9 text-[#12B886] dark:text-[#38D9A9] mx-auto" />
            <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Import Complete!
            </p>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
              Populating your resume editor and updating the live preview...
            </p>
          </div>
        )}

        {/* Step 6: Error State */}
        {step === 'error' && (
          <div
            data-testid="import-error-state"
            className="p-6 space-y-5"
          >
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#E03131] dark:text-[#FF6B6B] shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-red-900 dark:text-red-200">
                    Could Not Import &ldquo;{selectedFileName || 'Document'}&rdquo;
                  </h3>
                  {errorCode && (
                    <span
                      data-testid="import-error-code"
                      className="px-2 py-0.5 text-[10px] font-mono font-bold bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-200 border border-red-300 dark:border-red-800 rounded"
                    >
                      {errorCode}
                    </span>
                  )}
                </div>
                <p className="text-xs text-red-800 dark:text-red-200/90 leading-relaxed">
                  {errorMessage}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] bg-slate-100 dark:bg-[#18223A] hover:bg-slate-200 dark:hover:bg-[#243049] rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={resetDialogState}
                data-testid="import-try-again-button"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
