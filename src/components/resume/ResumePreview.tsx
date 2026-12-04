import React, { useEffect, useRef, useState } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { ResumeDocument } from './ResumeDocument';
import { A4_WIDTH_PX, A4_HEIGHT_PX } from '../../lib/resume/pdf-export';
import { TEMPLATE_DEFINITIONS } from '../../lib/resume/types';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileText,
  Maximize2,
  PanelLeftOpen,
} from 'lucide-react';

interface ResumePreviewProps {
  isEditorCollapsed?: boolean;
  onExpandEditor?: () => void;
  onOpenFullPreview?: () => void;
  onOpenDesign?: () => void;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  isEditorCollapsed = false,
  onExpandEditor,
  onOpenFullPreview,
  onOpenDesign,
}) => {
  const resume = useResumeStore((s) => s.resume);

  const viewportRef = useRef<HTMLDivElement>(null);
  const liveDocRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState<number>(0.78);
  const [autoFit, setAutoFit] = useState<boolean>(true);
  const [docHeight, setDocHeight] = useState<number>(A4_HEIGHT_PX);

  // Measure available width to auto-scale A4 preview smoothly (including sidebar collapse/expand)
  useEffect(() => {
    const updateScale = () => {
      if (!viewportRef.current || !autoFit) return;
      const availableWidth = viewportRef.current.clientWidth - 48;
      if (availableWidth > 240) {
        const computed = Math.min(1, Math.max(0.38, availableWidth / A4_WIDTH_PX));
        setScale(Number(computed.toFixed(2)));
      }
    };

    updateScale();
    const observer =
      typeof ResizeObserver !== 'undefined' && viewportRef.current
        ? new ResizeObserver(updateScale)
        : null;
    if (observer && viewportRef.current) {
      observer.observe(viewportRef.current);
    }
    window.addEventListener('resize', updateScale);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [autoFit, isEditorCollapsed]);

  // Track natural document height so wrapper height matches scaled A4 document
  useEffect(() => {
    if (!liveDocRef.current) return;
    const measure = () => {
      if (liveDocRef.current) {
        setDocHeight(Math.max(A4_HEIGHT_PX, liveDocRef.current.scrollHeight));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(liveDocRef.current);
    return () => observer.disconnect();
  }, [resume]);

  const pageCount = Math.max(1, Math.ceil((docHeight - 12) / A4_HEIGHT_PX));
  const currentTpl =
    TEMPLATE_DEFINITIONS.find((t) => t.id === resume.selectedTemplate) ||
    TEMPLATE_DEFINITIONS[0];

  const handleZoomOut = () => {
    setAutoFit(false);
    setScale((prev) => Math.max(0.4, Number((prev - 0.08).toFixed(2))));
  };

  const handleZoomIn = () => {
    setAutoFit(false);
    setScale((prev) => Math.min(1.15, Number((prev + 0.08).toFixed(2))));
  };

  const handleResetZoom = () => {
    setAutoFit(true);
  };

  return (
    <div
      data-testid="resume-preview-panel"
      className="relative min-h-0 flex-1 flex flex-col studio-dot-grid overflow-hidden"
    >
      {/* Top Studio Control Bar Inside Preview Panel */}
      <div className="sticky top-0 z-10 h-11 px-4 border-b border-[#E5E7EB] dark:border-[#243049] bg-white/95 dark:bg-[#121A2E]/95 backdrop-blur-sm shrink-0 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {isEditorCollapsed && onExpandEditor && (
            <button
              type="button"
              data-testid="expand-editor-btn"
              onClick={onExpandEditor}
              aria-label="Show studio sidebar"
              title="Show studio sidebar"
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200/80 dark:hover:bg-[#243049] border border-[#E5E7EB] dark:border-[#243049] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <PanelLeftOpen className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
              <span>Show Studio</span>
            </button>
          )}

          {/* Clean Unboxed Document Metadata */}
          <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#CBD5E1] min-w-0">
            {onOpenDesign ? (
              <button
                type="button"
                onClick={onOpenDesign}
                className="font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors cursor-pointer truncate max-w-[160px] sm:max-w-none"
                title="Customize template and color"
              >
                {currentTpl.name}
              </button>
            ) : (
              <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                {currentTpl.name}
              </span>
            )}
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums whitespace-nowrap shrink-0">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>
                A4 · {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
              </span>
            </span>
          </div>
        </div>

        {/* Zoom Controls & Full Preview */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center bg-[#F3F4F0] dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049] rounded-lg p-0.5">
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out preview"
              className="p-1 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#121A2E] rounded-md transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in preview"
              className="p-1 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#121A2E] rounded-md transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              title="Fit to width"
              aria-label="Reset zoom to fit width"
              className="p-1 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#121A2E] rounded-md transition-colors cursor-pointer border-l border-[#E5E7EB] dark:border-[#243049]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {onOpenFullPreview && (
            <button
              type="button"
              data-testid="full-preview-btn"
              onClick={onOpenFullPreview}
              aria-label="Full resume preview"
              title="Open full screen preview"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#18223A] hover:bg-[#F3F4F0] dark:hover:bg-[#243049] border border-[#E5E7EB] dark:border-[#243049] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
              <span className="hidden sm:inline">Full Preview</span>
              <span className="sm:hidden">Full</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable A4 Architectural Document Stage */}
      <div
        ref={viewportRef}
        data-testid="resume-preview-scroll-container"
        className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain studio-scroll p-6 sm:p-8 flex justify-center items-start"
      >
        <div
          style={{
            width: `${Math.round(A4_WIDTH_PX * scale)}px`,
            height: `${Math.round(docHeight * scale)}px`,
          }}
          className="relative shrink-0 overflow-hidden shadow-[0_24px_48px_-12px_rgba(15,23,42,0.16),0_0_0_1px_rgba(15,23,42,0.06)] bg-white"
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
              ref={liveDocRef}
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
