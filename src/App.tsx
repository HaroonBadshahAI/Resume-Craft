import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useResumeStore } from './lib/resume/store';
import { TEMPLATE_DEFINITIONS } from './lib/resume/types';
import { calculateATSScore } from './lib/resume/ats-score';
import {
  FocusSectionRequest,
  ResumeEditor,
} from './components/resume/editor/ResumeEditor';
import { DesignStudioPanel } from './components/resume/DesignStudioPanel';
import { ATSReadiness } from './components/resume/ATSReadiness';
import { ResumePreview } from './components/resume/ResumePreview';
import { FullPreviewOverlay } from './components/resume/FullPreviewOverlay';
import { ResumeDocument } from './components/resume/ResumeDocument';
import { TemplateGallery } from './components/resume/TemplateGallery';
import { ImportResumeDialog } from './components/resume/ImportResumeDialog';
import { ConfirmDialog } from './components/resume/ConfirmDialog';
import { ToastViewport } from './components/resume/ToastViewport';
import { A4_WIDTH_PX, exportResumeToPdf } from './lib/resume/pdf-export';
import {
  Download,
  RotateCcw,
  FilePlus2,
  FileUp,
  Loader2,
  MoreHorizontal,
  LayoutTemplate,
} from 'lucide-react';

type WorkspaceMode = 'content' | 'design' | 'ats';
type MobileViewTab = WorkspaceMode | 'preview';

export default function App() {
  const resume = useResumeStore((s) => s.resume);
  const hydrate = useResumeStore((s) => s.hydrate);
  const storageWarning = useResumeStore((s) => s.storageWarning);
  const loadSampleResume = useResumeStore((s) => s.loadSampleResume);
  const resetToBlankResume = useResumeStore((s) => s.resetToBlankResume);
  const addToast = useResumeStore((s) => s.addToast);

  const exportContainerRef = useRef<HTMLDivElement | null>(null);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('content');
  const [mobileTab, setMobileTab] = useState<MobileViewTab>('content');
  const [isEditorCollapsed, setIsEditorCollapsed] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<'sample' | 'new' | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isFullPreviewOpen, setIsFullPreviewOpen] = useState(false);
  const [focusSectionRequest, setFocusSectionRequest] =
    useState<FocusSectionRequest | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isMoreMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setIsMoreMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMoreMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isMoreMenuOpen]);

  const atsReport = useMemo(() => calculateATSScore(resume), [resume]);

  const activeTemplateMeta =
    TEMPLATE_DEFINITIONS.find((t) => t.id === resume.selectedTemplate) ||
    TEMPLATE_DEFINITIONS[0];

  const handleSelectWorkspaceMode = (mode: WorkspaceMode) => {
    setWorkspaceMode(mode);
    setMobileTab(mode);
    setIsEditorCollapsed(false);
  };

  const handleNavigateFromAts = (targetSectionId: string) => {
    setWorkspaceMode('content');
    setMobileTab('content');
    setIsEditorCollapsed(false);
    setFocusSectionRequest({
      sectionId: targetSectionId,
      nonce: Date.now(),
    });
  };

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

  const currentLeftView: WorkspaceMode =
    mobileTab !== 'preview' ? mobileTab : workspaceMode;

  return (
    <div
      data-testid="app-shell"
      className="flex flex-col h-dvh overflow-hidden w-full relative bg-[#F8FAFC] text-[#0F172A]"
    >
      {/* CALM 3-ZONE TOP HEADER */}
      <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-white border-b border-slate-200/90 flex items-center justify-between gap-4 lg:gap-8 shrink-0">
        {/* Zone 1: Clean Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => e.preventDefault()}
          className="font-display text-[17px] font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
        >
          ResumeCraft
        </a>

        {/* Zone 2: Clean Workspace Navigation (Desktop) */}
        <nav
          aria-label="Primary workspace navigation"
          className="hidden lg:flex items-center gap-7 h-full"
        >
          <button
            type="button"
            data-testid="workspace-tab-content"
            aria-current={workspaceMode === 'content' ? 'page' : undefined}
            onClick={() => handleSelectWorkspaceMode('content')}
            className={`h-full inline-flex items-center text-[13px] border-b-2 -mb-[1px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              workspaceMode === 'content' && !isEditorCollapsed
                ? 'border-slate-950 text-slate-950 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            Content
          </button>

          <button
            type="button"
            data-testid="workspace-tab-design"
            aria-current={workspaceMode === 'design' ? 'page' : undefined}
            onClick={() => handleSelectWorkspaceMode('design')}
            className={`h-full inline-flex items-center text-[13px] border-b-2 -mb-[1px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              workspaceMode === 'design' && !isEditorCollapsed
                ? 'border-slate-950 text-slate-950 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            Design
          </button>

          <button
            type="button"
            data-testid="workspace-tab-ats"
            aria-current={workspaceMode === 'ats' ? 'page' : undefined}
            onClick={() => handleSelectWorkspaceMode('ats')}
            className={`h-full inline-flex items-center gap-1.5 text-[13px] border-b-2 -mb-[1px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              workspaceMode === 'ats' && !isEditorCollapsed
                ? 'border-slate-950 text-slate-950 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-900 font-medium'
            }`}
          >
            <span>ATS Check</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span
              data-testid="header-ats-score"
              className={`font-mono text-xs tabular-nums ${
                atsReport.totalScore >= 85
                  ? 'text-emerald-700'
                  : atsReport.totalScore >= 60
                    ? 'text-indigo-600'
                    : 'text-amber-700'
              }`}
            >
              {atsReport.totalScore}
            </span>
          </button>
        </nav>

        {/* Zone 3: Document Actions & Primary Export CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            data-testid="toolbar-import-resume-button"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileUp className="w-3.5 h-3.5 text-slate-500" />
            <span>Import</span>
          </button>

          {/* Compact Overflow Menu for Secondary Document Actions */}
          <div ref={moreMenuRef} className="relative">
            <button
              type="button"
              data-testid="document-actions-menu-trigger"
              onClick={() => setIsMoreMenuOpen((prev) => !prev)}
              aria-label="Document options"
              aria-expanded={isMoreMenuOpen}
              aria-haspopup="menu"
              className="h-9 w-9 inline-flex items-center justify-center text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {isMoreMenuOpen && (
              <div
                role="menu"
                aria-label="Document options"
                className="absolute right-0 top-full mt-1.5 z-50 w-52 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsImportOpen(true);
                  }}
                  className="sm:hidden w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 flex items-center gap-2.5 cursor-pointer"
                >
                  <FileUp className="w-3.5 h-3.5 text-slate-500" />
                  <span>Import Resume</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsGalleryOpen(true);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 flex items-center gap-2.5 cursor-pointer"
                >
                  <LayoutTemplate className="w-3.5 h-3.5 text-slate-500" />
                  <span>Full Template Gallery</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  data-testid="menu-load-sample-btn"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setConfirmMode('sample');
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 flex items-center gap-2.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Load Sample Resume</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  data-testid="menu-new-blank-btn"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setConfirmMode('new');
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 flex items-center gap-2.5 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>New Blank Resume</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPdf}
            data-testid="download-pdf-button"
            className="inline-flex items-center gap-2 h-9 px-3.5 sm:px-4 text-xs font-semibold text-white bg-slate-950 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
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

      {/* COMPACT MOBILE WORKSPACE BAR (< lg) — Total sticky height = 56 + 44 = 100px (11.8% of 844px) */}
      <div className="lg:hidden sticky top-14 z-20 h-11 bg-white border-b border-slate-200/90 px-3 flex items-center justify-between gap-2 shrink-0">
        <div
          role="tablist"
          aria-label="Mobile workspace tabs"
          className="flex-1 min-w-0 inline-flex items-center bg-slate-100 p-0.5 rounded-lg"
        >
          {(
            [
              { id: 'content', label: 'Content' },
              { id: 'design', label: 'Design' },
              { id: 'ats', label: `ATS · ${atsReport.totalScore}` },
              { id: 'preview', label: 'Preview' },
            ] as const
          ).map((tab) => {
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`mobile-tab-${tab.id}`}
                onClick={() => {
                  setMobileTab(tab.id);
                  if (tab.id !== 'preview') {
                    setWorkspaceMode(tab.id);
                  }
                }}
                className={`flex-1 py-1 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  active
                    ? 'bg-white text-slate-950 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN WORKSPACE: LEFT STUDIO RAIL (CONTENT / DESIGN / ATS) | RIGHT LIVE A4 PREVIEW */}
      <main className="relative flex-1 min-h-0 w-full flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANEL — COLLAPSIBLE STUDIO WORKSPACE */}
        <section
          aria-label="Resume Studio Panel"
          data-testid="editor-layout-section"
          className={`relative w-full lg:w-[46%] xl:w-[44%] lg:max-w-[660px] lg:shrink-0 min-h-0 flex-1 lg:flex-none lg:h-full overflow-hidden border-r border-slate-200/90 ${
            mobileTab !== 'preview' ? 'flex flex-col' : 'hidden'
          } ${isEditorCollapsed ? 'lg:hidden' : 'lg:flex lg:flex-col'}`}
        >
          {currentLeftView === 'content' && (
            <ResumeEditor
              onRequestSample={() => setConfirmMode('sample')}
              onRequestNew={() => setConfirmMode('new')}
              onCollapseSidebar={() => setIsEditorCollapsed(true)}
              focusSectionRequest={focusSectionRequest}
            />
          )}

          {currentLeftView === 'design' && (
            <DesignStudioPanel
              onCollapseSidebar={() => setIsEditorCollapsed(true)}
              onOpenFullGalleryModal={() => setIsGalleryOpen(true)}
            />
          )}

          {currentLeftView === 'ats' && (
            <ATSReadiness
              onNavigateToSection={handleNavigateFromAts}
              onNavigateToDesign={() => handleSelectWorkspaceMode('design')}
              onCollapseSidebar={() => setIsEditorCollapsed(true)}
            />
          )}
        </section>

        {/* RIGHT PANEL — DISTRACTION-FREE LIVE A4 PREVIEW */}
        <section
          aria-label="Resume Preview"
          data-testid="preview-layout-section"
          className={`relative flex-1 min-w-0 min-h-0 lg:h-full overflow-hidden ${
            mobileTab === 'preview' ? 'flex flex-col' : 'hidden lg:flex lg:flex-col'
          }`}
        >
          <ResumePreview
            isEditorCollapsed={isEditorCollapsed}
            onExpandEditor={() => setIsEditorCollapsed(false)}
            onOpenFullPreview={() => setIsFullPreviewOpen(true)}
            onOpenDesign={() => handleSelectWorkspaceMode('design')}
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

