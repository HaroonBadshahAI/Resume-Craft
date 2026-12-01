import React, { useEffect, useRef, useState } from 'react';
import { useResumeStore } from './lib/resume/store';
import { TEMPLATE_DEFINITIONS } from './lib/resume/types';
import { ResumeEditor } from './components/resume/editor/ResumeEditor';
import { ResumePreview } from './components/resume/ResumePreview';
import { FullPreviewOverlay } from './components/resume/FullPreviewOverlay';
import { ResumeDocument } from './components/resume/ResumeDocument';
import { TemplateGallery } from './components/resume/TemplateGallery';
import { ImportResumeDialog } from './components/resume/ImportResumeDialog';
import { AccentColorPicker } from './components/resume/AccentColorPicker';
import { ConfirmDialog } from './components/resume/ConfirmDialog';
import { ToastViewport } from './components/resume/ToastViewport';
import { A4_WIDTH_PX, exportResumeToPdf } from './lib/resume/pdf-export';
import {
  Download,
  LayoutTemplate,
  RotateCcw,
  FilePlus2,
  FileUp,
  Loader2,
  PenLine,
  Eye,
} from 'lucide-react';

export default function App() {
  const resume = useResumeStore((s) => s.resume);
  const hydrate = useResumeStore((s) => s.hydrate);
  const storageWarning = useResumeStore((s) => s.storageWarning);
  const loadSampleResume = useResumeStore((s) => s.loadSampleResume);
  const resetToBlankResume = useResumeStore((s) => s.resetToBlankResume);
  const addToast = useResumeStore((s) => s.addToast);

  const exportContainerRef = useRef<HTMLDivElement | null>(null);

  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<'sample' | 'new' | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor');
  const [isEditorCollapsed, setIsEditorCollapsed] = useState(false);
  const [isFullPreviewOpen, setIsFullPreviewOpen] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const activeTemplateMeta =
    TEMPLATE_DEFINITIONS.find((t) => t.id === resume.selectedTemplate) ||
    TEMPLATE_DEFINITIONS[0];

  const handleDownloadPdf = async () => {
    if (isExporting) return;
    if (!exportContainerRef.current) {
      addToast({
        type: 'error',
        title: 'Export Container Not Ready',
        description: 'Please wait a moment and try downloading again.',
      });
      return;
    }

    setIsExporting(true);
    try {
      const { filename, pageCount } = await exportResumeToPdf(
        exportContainerRef.current,
        resume.personal.fullName
      );
      addToast({
        type: 'success',
        title: 'PDF Downloaded Successfully',
        description: `Saved ${filename} (${pageCount} ${pageCount === 1 ? 'page' : 'pages'}, ${activeTemplateMeta.name}).`,
      });
    } catch (err) {
      console.error('PDF export error:', err);
      addToast({
        type: 'error',
        title: 'PDF Generation Failed',
        description:
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred while generating the PDF.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      data-testid="app-shell"
      className="flex flex-col h-dvh overflow-hidden w-full relative bg-[#F8FAFC] text-[#0F172A]"
    >
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-30 h-13 lg:h-14 px-3.5 sm:px-5 lg:px-6 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 flex items-center justify-between gap-3 lg:gap-6 shrink-0">
        {/* Zone 1: Brand Identity */}
        <a
          href="#top"
          onClick={(e) => e.preventDefault()}
          className="inline-flex items-center gap-2.5 text-slate-950 whitespace-nowrap shrink-0 group"
        >
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-lg bg-slate-950 text-white flex items-center justify-center shadow-xs group-hover:bg-indigo-600 transition-colors"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="w-4 h-4"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <rect x="2.5" y="2" width="11" height="12" rx="1.75" />
              <path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3" strokeLinecap="round" />
            </svg>
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-950">
            ResumeCraft
          </span>
        </a>

        {/* Zone 2: Desktop Workspace Controls */}
        <nav
          aria-label="Resume customization and data controls"
          className="hidden md:flex items-center gap-2 lg:gap-2.5"
        >
          {/* Template Gallery Trigger */}
          <button
            type="button"
            data-testid="open-templates-btn"
            onClick={() => setIsGalleryOpen(true)}
            className="inline-flex items-center gap-2 h-9 px-3 text-xs font-semibold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-slate-300/90 rounded-lg shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span className="hidden lg:inline text-slate-500 font-medium">
              Template
            </span>
            <span className="text-slate-950 font-semibold max-w-[130px] truncate">
              {activeTemplateMeta.name}
            </span>
          </button>

          {/* Accent Color Selector & Custom Color Picker */}
          <AccentColorPicker
            align="right"
            triggerTestId="accent-color-picker-trigger"
          />

          {/* Segmented Document Controls */}
          <div className="inline-flex items-center h-9 p-0.5 bg-slate-100/90 border border-slate-200/80 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setIsImportOpen(true)}
              data-testid="toolbar-import-resume-button"
              className="inline-flex items-center gap-1.5 h-full px-2.5 text-xs font-semibold text-slate-700 hover:text-indigo-700 hover:bg-white rounded-md transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileUp className="w-3.5 h-3.5 text-indigo-600" />
              <span>Import</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmMode('sample')}
              className="inline-flex items-center gap-1.5 h-full px-2.5 text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Sample</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmMode('new')}
              className="inline-flex items-center gap-1.5 h-full px-2.5 text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-slate-400" />
              <span>New</span>
            </button>
          </div>
        </nav>

        {/* Zone 3: Primary Export Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="md:hidden inline-flex items-center gap-1 h-8 px-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileUp className="w-3.5 h-3.5 text-slate-600" />
            <span>Import</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPdf}
            data-testid="download-pdf-button"
            className="inline-flex items-center gap-2 h-9 px-3.5 sm:px-4 text-xs font-semibold text-white bg-slate-950 hover:bg-slate-800 disabled:opacity-60 rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.2)] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Optional Storage Quota Warning Banner */}
      {storageWarning && (
        <div
          role="alert"
          className="px-6 py-2 bg-amber-50 border-b border-amber-200 text-xs font-medium text-amber-800 flex items-center justify-between"
        >
          <span>{storageWarning}</span>
        </div>
      )}

      {/* COMPACT MOBILE VIEW & STYLE BAR (< lg) — Total sticky height ~102px (<13% of 844px) */}
      <div className="lg:hidden sticky top-13 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 px-3 py-1.5 flex items-center justify-between gap-2 shrink-0">
        <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setMobileTab('editor')}
            className={`py-1.5 px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
              mobileTab === 'editor'
                ? 'bg-white text-slate-950 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PenLine className="w-3 h-3" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`py-1.5 px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
              mobileTab === 'preview'
                ? 'bg-white text-slate-950 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Preview</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsGalleryOpen(true)}
            aria-label="Open templates"
            className="md:hidden inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden xs:inline">Templates</span>
          </button>

          <div className="md:hidden shrink-0">
            <AccentColorPicker
              compact
              align="right"
              triggerTestId="mobile-accent-color-picker-trigger"
            />
          </div>
        </div>
      </div>

      {/* MAIN WORKSPACE: LEFT 43% EDITOR | RIGHT 57% LIVE A4 PREVIEW */}
      <main className="relative flex-1 min-h-0 w-full flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANEL — COLLAPSIBLE RESUME EDITOR */}
        <section
          aria-label="Resume Editor"
          data-testid="editor-layout-section"
          className={`relative w-full lg:w-[44%] xl:w-[42%] lg:shrink-0 min-h-0 flex-1 lg:flex-none lg:h-full overflow-y-auto border-r border-slate-200/90 ${
            mobileTab === 'editor' ? 'flex flex-col' : 'hidden'
          } ${isEditorCollapsed ? 'lg:hidden' : 'lg:flex lg:flex-col'}`}
        >
          <ResumeEditor
            onOpenImport={() => setIsImportOpen(true)}
            onRequestSample={() => setConfirmMode('sample')}
            onRequestNew={() => setConfirmMode('new')}
            onCollapseSidebar={() => setIsEditorCollapsed(true)}
          />
        </section>

        {/* RIGHT PANEL — ATS READINESS & LIVE A4 PREVIEW */}
        <section
          aria-label="Resume Preview"
          data-testid="preview-layout-section"
          className={`relative flex-1 min-w-0 min-h-0 lg:h-full overflow-y-auto ${
            mobileTab === 'preview' ? 'flex flex-col' : 'hidden lg:flex lg:flex-col'
          }`}
        >
          <ResumePreview
            isEditorCollapsed={isEditorCollapsed}
            onExpandEditor={() => setIsEditorCollapsed(false)}
            onOpenFullPreview={() => setIsFullPreviewOpen(true)}
          />
        </section>
      </main>

      {/*
        DEDICATED UNSCALED A4 EXPORT CONTAINER AT (0,0)
        Clipped to height:0 / overflow:hidden in the live DOM so it never causes document scroll,
        and temporarily expanded during export / in html2canvas-pro's onclone callback.
      */}
      <div
        data-pdf-export-root="true"
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: '0px',
          left: '0px',
          width: `${A4_WIDTH_PX}px`,
          height: '0px',
          zIndex: -9999,
          opacity: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <ResumeDocument
          ref={exportContainerRef}
          data={resume}
          showPageGuides={false}
        />
      </div>

      {/* TEMPLATE GALLERY MODAL */}
      <TemplateGallery
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
      />

      {/* IMPORT EXISTING RESUME DIALOG */}
      <ImportResumeDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
      />

      {/* FULL-SCREEN DISTRACTION-FREE PREVIEW OVERLAY */}
      <FullPreviewOverlay
        isOpen={isFullPreviewOpen}
        onClose={() => setIsFullPreviewOpen(false)}
        onDownloadPdf={handleDownloadPdf}
        isExporting={isExporting}
      />

      {/* CONFIRMATION DIALOG FOR LOAD SAMPLE */}
      <ConfirmDialog
        isOpen={confirmMode === 'sample'}
        title="Load Sample Resume?"
        description="This will replace your current resume fields with Ayesha Khan's complete sample profile. Your current template and accent color will be kept."
        confirmLabel="Load Sample Data"
        confirmVariant="primary"
        onConfirm={loadSampleResume}
        onCancel={() => setConfirmMode(null)}
      />

      {/* CONFIRMATION DIALOG FOR NEW BLANK RESUME */}
      <ConfirmDialog
        isOpen={confirmMode === 'new'}
        title="Start a New Blank Resume?"
        description="This will clear all personal details, experience, education, skills, and uploaded photo so you can build a new resume from scratch."
        confirmLabel="Clear & Start New"
        confirmVariant="danger"
        onConfirm={resetToBlankResume}
        onCancel={() => setConfirmMode(null)}
      />

      {/* TOAST NOTIFICATIONS */}
      <ToastViewport />
    </div>
  );
}
