import React, { useEffect, useRef, useState } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { TEMPLATE_DEFINITIONS, TemplateId } from '../../lib/resume/types';
import { A4_HEIGHT_PX, A4_WIDTH_PX } from '../../lib/resume/pdf-export';
import { ResumeDocument } from './ResumeDocument';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface FullPreviewOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onDownloadPdf: () => void;
  isExporting?: boolean;
}

export const FullPreviewOverlay: React.FC<FullPreviewOverlayProps> = ({
  isOpen,
  onClose,
  onDownloadPdf,
  isExporting = false,
}) => {
  const resume = useResumeStore((s) => s.resume);
  const setTemplate = useResumeStore((s) => s.setTemplate);

  const stageRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState<number>(1);
  const [autoFit, setAutoFit] = useState<boolean>(true);
  const [docHeight, setDocHeight] = useState<number>(A4_HEIGHT_PX);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const updateScale = () => {
      if (!stageRef.current || !autoFit) return;
      const availableWidth = stageRef.current.clientWidth - 48;
      if (availableWidth > 200) {
        const computed = Math.min(
          1.12,
          Math.max(0.38, availableWidth / A4_WIDTH_PX)
        );
        setScale(Number(computed.toFixed(2)));
      }
    };

    updateScale();
    const observer =
      typeof ResizeObserver !== 'undefined' && stageRef.current
        ? new ResizeObserver(updateScale)
        : null;
    if (observer && stageRef.current) {
      observer.observe(stageRef.current);
    }
    window.addEventListener('resize', updateScale);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [isOpen, autoFit]);

  useEffect(() => {
    if (!isOpen || !docRef.current) return;
    const measure = () => {
      if (docRef.current) {
        setDocHeight(Math.max(A4_HEIGHT_PX, docRef.current.scrollHeight));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(docRef.current);
    return () => observer.disconnect();
  }, [isOpen, resume]);

  if (!isOpen) return null;

  const pageCount = Math.max(1, Math.ceil((docHeight - 12) / A4_HEIGHT_PX));
  const currentTplIdx = Math.max(
    0,
    TEMPLATE_DEFINITIONS.findIndex((t) => t.id === resume.selectedTemplate)
  );
  const currentTpl =
    TEMPLATE_DEFINITIONS[currentTplIdx] || TEMPLATE_DEFINITIONS[0];

  const handleCycleTemplate = (delta: number) => {
    const nextIdx =
      (currentTplIdx + delta + TEMPLATE_DEFINITIONS.length) %
      TEMPLATE_DEFINITIONS.length;
    setTemplate(TEMPLATE_DEFINITIONS[nextIdx].id as TemplateId);
  };

  const handleZoomOut = () => {
    setAutoFit(false);
    setScale((prev) => Math.max(0.4, Number((prev - 0.1).toFixed(2))));
  };

  const handleZoomIn = () => {
    setAutoFit(false);
    setScale((prev) => Math.min(1.4, Number((prev + 0.1).toFixed(2))));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full Resume Preview"
      data-testid="full-preview-modal"
      className="fixed inset-0 z-50 flex flex-col studio-dot-grid"
    >
      {/* Top Studio Bar */}
      <header className="h-14 px-3.5 sm:px-6 bg-white/95 dark:bg-[#121A2E]/95 backdrop-blur-sm border-b border-[#E5E7EB] dark:border-[#243049] flex items-center justify-between gap-3 shrink-0">
        {/* Left: Candidate & Page Context */}
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
              {resume.personal.fullName?.trim() || 'Untitled Resume'}
            </h2>
            <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] flex items-center gap-1.5 truncate">
              <span>{currentTpl.name}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <FileText className="w-3 h-3 text-slate-400" />
                A4 · {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
              </span>
            </p>
          </div>
        </div>

        {/* Center/Right: Template Cycle + Zoom + Download + Exit */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Template Switcher */}
          <div className="hidden md:inline-flex items-center bg-[#F3F4F0] dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049] rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => handleCycleTemplate(-1)}
              aria-label="Previous template"
              title="Previous template"
              className="p-1.5 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#121A2E] rounded-md transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
              {currentTpl.name}
            </span>
            <button
              type="button"
              onClick={() => handleCycleTemplate(1)}
              aria-label="Next template"
              title="Next template"
              className="p-1.5 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#121A2E] rounded-md transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="hidden sm:inline-flex items-center bg-[#F3F4F0] dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049] rounded-lg p-0.5">
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out full preview"
              className="p-1.5 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#121A2E] rounded-md transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in full preview"
              className="p-1.5 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#121A2E] rounded-md transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setAutoFit(true)}
              aria-label="Fit full preview to width"
              title="Fit to width"
              className="p-1.5 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#121A2E] rounded-md transition-colors cursor-pointer border-l border-[#E5E7EB] dark:border-[#243049]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span className="hidden sm:inline">Generating...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            data-testid="exit-full-preview-btn"
            aria-label="Exit full preview"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#18223A] hover:bg-[#F3F4F0] dark:hover:bg-[#243049] border border-[#E5E7EB] dark:border-[#243049] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Minimize2 className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
            <span>Exit Full</span>
          </button>
        </div>
      </header>

      {/* Scrollable Centered A4 Document Stage */}
      <div
        ref={stageRef}
        data-testid="full-preview-scroll-container"
        className="flex-1 min-h-0 overflow-y-auto overflow-x-auto studio-scroll p-6 sm:p-10 flex justify-center items-start"
      >
        <div
          style={{
            width: `${Math.round(A4_WIDTH_PX * scale)}px`,
            height: `${Math.round(docHeight * scale)}px`,
          }}
          className="relative shrink-0 overflow-hidden shadow-[0_28px_60px_-14px_rgba(15,23,42,0.22),0_0_0_1px_rgba(15,23,42,0.08)] bg-white"
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${A4_WIDTH_PX}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="bg-white"
          >
            <ResumeDocument
              ref={docRef}
              data={resume}
              showPageGuides={pageCount > 1}
              pageCount={pageCount}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
