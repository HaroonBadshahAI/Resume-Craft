import React, { useEffect, useRef, useState } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { ResumeDocument } from './ResumeDocument';
import { A4_WIDTH_PX, A4_HEIGHT_PX } from '../../lib/resume/pdf-export';
import { TEMPLATE_DEFINITIONS, TemplateId } from '../../lib/resume/types';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  LayoutGrid,
  Maximize2,
  PanelLeftOpen,
} from 'lucide-react';

interface ResumePreviewProps {
  isEditorCollapsed?: boolean;
  onExpandEditor?: () => void;
  onOpenFullPreview?: () => void;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  isEditorCollapsed = false,
  onExpandEditor,
  onOpenFullPreview,
}) => {
  const resume = useResumeStore((s) => s.resume);
  const setTemplate = useResumeStore((s) => s.setTemplate);

  const viewportRef = useRef<HTMLDivElement>(null);
  const liveDocRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState<number>(0.78);
  const [autoFit, setAutoFit] = useState<boolean>(true);
  const [docHeight, setDocHeight] = useState<number>(A4_HEIGHT_PX);
  const [isTemplateMenuOpen, setIsTemplateMenuOpen] = useState(false);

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

  useEffect(() => {
    if (!isTemplateMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsTemplateMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsTemplateMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isTemplateMenuOpen]);

  const pageCount = Math.max(1, Math.ceil((docHeight - 12) / A4_HEIGHT_PX));
  const currentTplIdx = Math.max(
    0,
    TEMPLATE_DEFINITIONS.findIndex((t) => t.id === resume.selectedTemplate)
  );
  const currentTpl = TEMPLATE_DEFINITIONS[currentTplIdx] || TEMPLATE_DEFINITIONS[0];

  const handleCycleTemplate = (delta: number) => {
    const nextIdx =
      (currentTplIdx + delta + TEMPLATE_DEFINITIONS.length) %
      TEMPLATE_DEFINITIONS.length;
    setTemplate(TEMPLATE_DEFINITIONS[nextIdx].id as TemplateId);
  };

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
      <div className="sticky top-0 z-10 px-4 py-2.5 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isEditorCollapsed && onExpandEditor && (
              <button
                type="button"
                data-testid="expand-editor-btn"
                onClick={onExpandEditor}
                aria-label="Show edit sidebar"
                title="Show edit sidebar"
                className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200/80 border border-slate-200/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <PanelLeftOpen className="w-3.5 h-3.5 text-slate-700" />
                <span>Edit Sidebar</span>
              </button>
            )}

            {/* Quick Template Switcher (No Overflow Scrollbars) */}
            <div ref={dropdownRef} className="relative flex items-center gap-1">
            <div className="inline-flex items-center bg-slate-100/90 border border-slate-200/80 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => handleCycleTemplate(-1)}
                aria-label="Previous template"
                title="Previous template"
                className="p-1.5 text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                data-testid="quick-template-dropdown-trigger"
                onClick={() => setIsTemplateMenuOpen((prev) => !prev)}
                aria-expanded={isTemplateMenuOpen}
                aria-haspopup="listbox"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-900 hover:bg-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-slate-500" />
                <span>{currentTpl.name}</span>
                <span className="hidden sm:inline text-[11px] font-normal text-slate-500">
                  · {currentTpl.badge}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                    isTemplateMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => handleCycleTemplate(1)}
                aria-label="Next template"
                title="Next template"
                className="p-1.5 text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {isTemplateMenuOpen && (
              <div
                role="listbox"
                aria-label="Quick template selector"
                className="absolute left-0 top-full mt-1.5 z-40 w-72 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 max-h-80 overflow-y-auto studio-scroll"
              >
                {TEMPLATE_DEFINITIONS.map((tpl) => {
                  const active = resume.selectedTemplate === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setTemplate(tpl.id as TemplateId);
                        setIsTemplateMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-100 text-slate-950 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate">{tpl.name}</div>
                        <div className="text-[11px] text-slate-400 font-normal">
                          {tpl.badge}
                        </div>
                      </div>
                      {active && <Check className="w-3.5 h-3.5 text-slate-900 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
            </div>
          </div>

          {/* Page Indicator, Zoom Controls & Full Preview */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 tabular-nums px-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>
                A4 · {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
              </span>
            </span>

            <div className="inline-flex items-center bg-slate-100/90 border border-slate-200/80 rounded-lg p-0.5">
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Zoom out preview"
                className="p-1.5 text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-colors cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs font-mono font-semibold text-slate-800 tabular-nums">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Zoom in preview"
                className="p-1.5 text-slate-600 hover:text-slate-950 hover:bg-white rounded-md transition-colors cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                title="Fit to width"
                aria-label="Reset zoom to fit width"
                className="p-1.5 text-slate-500 hover:text-slate-950 hover:bg-white rounded-md transition-colors cursor-pointer border-l border-slate-200/70"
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200/90 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5 text-slate-600" />
                <span className="hidden sm:inline">Full Preview</span>
                <span className="sm:hidden">Full</span>
              </button>
            )}
          </div>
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
            />
          </div>
        </div>
      </div>
    </div>
  );
};
