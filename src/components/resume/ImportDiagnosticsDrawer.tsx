import React, { useMemo, useState } from 'react';
import { ParsedResumeImport } from '../../lib/resume/import/resume-parser';
import {
  DetectedSectionBoundary,
  GeometricLine,
} from '../../lib/resume/import/import-types';
import {
  FileText,
  ChevronDown,
  ChevronUp,
  Layers,
  Eye,
  Copy,
  Check,
} from 'lucide-react';

interface ImportDiagnosticsDrawerProps {
  parsedImport: ParsedResumeImport;
}

type InspectorTab = 'reconstruct' | 'boundaries' | 'raw';

const SECTION_COLOR_CLASSES: Record<
  string,
  { border: string; bg: string; label: string }
> = {
  header: {
    border: 'border-slate-400',
    bg: 'bg-slate-200/75',
    label: 'Header / Contact',
  },
  summary: {
    border: 'border-indigo-400',
    bg: 'bg-indigo-100/80',
    label: 'Summary / About',
  },
  experience: {
    border: 'border-emerald-500',
    bg: 'bg-emerald-100/80',
    label: 'Experience',
  },
  education: {
    border: 'border-blue-500',
    bg: 'bg-blue-100/80',
    label: 'Education',
  },
  skills: {
    border: 'border-amber-500',
    bg: 'bg-amber-100/80',
    label: 'Skills',
  },
  languages: {
    border: 'border-violet-500',
    bg: 'bg-violet-100/80',
    label: 'Languages',
  },
  projects: {
    border: 'border-cyan-500',
    bg: 'bg-cyan-100/80',
    label: 'Projects',
  },
  certifications: {
    border: 'border-rose-500',
    bg: 'bg-rose-100/80',
    label: 'Certifications',
  },
};

function findSectionForLine(
  lineIndex: number,
  boundaries: DetectedSectionBoundary[]
): string {
  for (const b of boundaries) {
    if (lineIndex >= b.headingLineIndex && lineIndex <= b.endLineIndex) {
      return b.section;
    }
  }
  return 'header';
}

export const ImportDiagnosticsDrawer: React.FC<
  ImportDiagnosticsDrawerProps
> = ({ parsedImport }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<InspectorTab>('reconstruct');
  const [copiedJson, setCopiedJson] = useState(false);

  const { artifacts, diagnostics } = parsedImport;
  const pageNumbers = useMemo(() => {
    const nums = new Set<number>();
    for (const l of artifacts.geometricLines) {
      nums.add(l.pageNumber);
    }
    return nums.size > 0 ? Array.from(nums).sort((a, b) => a - b) : [1];
  }, [artifacts.geometricLines]);

  const handleCopyArtifacts = async () => {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(
          {
            fileName: parsedImport.fileName,
            fileType: parsedImport.fileType,
            usedOcr: parsedImport.usedOcr,
            sectionStatuses: diagnostics.sectionStatuses,
            dateIssues: diagnostics.dateIssues,
            detectedSections: artifacts.detectedSections,
            geometricLinesCount: artifacts.geometricLines.length,
            blocksCount: artifacts.blocks.length,
          },
          null,
          2
        )
      );
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  return (
    <div
      data-testid="import-diagnostics-drawer"
      className="border border-[#E5E7EB] dark:border-[#243049] rounded-xl bg-white dark:bg-[#121A2E] overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        data-testid="toggle-diagnostics-drawer"
        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-[#18223A] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>
            Extraction Artifacts, Spatial Reconstruction &amp; Raw Text (
            {artifacts.geometricLines.length} lines ·{' '}
            {artifacts.detectedSections.length} sections)
          </span>
        </span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-[#E5E7EB] dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#0B1020] p-4 space-y-3">
          {/* Sub-tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#18223A]">
              <button
                type="button"
                onClick={() => setActiveTab('reconstruct')}
                data-testid="tab-spatial-reconstruct"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                  activeTab === 'reconstruct'
                    ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Spatial Reconstruction</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('boundaries')}
                data-testid="tab-section-boundaries"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                  activeTab === 'boundaries'
                    ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>Section Boundaries</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('raw')}
                data-testid="tab-raw-text"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                  activeTab === 'raw'
                    ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>Raw Extracted Text</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyArtifacts()}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] hover:bg-slate-100 dark:hover:bg-[#18223A] rounded-md cursor-pointer"
            >
              {copiedJson ? (
                <Check className="w-3 h-3 text-[#12B886] dark:text-[#38D9A9]" />
              ) : (
                <Copy className="w-3 h-3 text-slate-500 dark:text-slate-400" />
              )}
              <span>{copiedJson ? 'Copied JSON' : 'Copy Diagnostics JSON'}</span>
            </button>
          </div>

          {/* Tab 1: Spatial Reconstruction Canvas */}
          {activeTab === 'reconstruct' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                {Object.entries(SECTION_COLOR_CLASSES).map(([key, meta]) => (
                  <span
                    key={key}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border ${meta.border} ${meta.bg} text-slate-800 font-medium`}
                  >
                    {meta.label}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto studio-scroll">
                {pageNumbers.map((pageNum) => {
                  const dim = artifacts.pageDimensions.find(
                    (d) => d.pageNumber === pageNum
                  ) || { pageNumber: pageNum, width: 612, height: 792 };
                  const pageLines: GeometricLine[] =
                    artifacts.geometricLines.filter(
                      (l) => l.pageNumber === pageNum
                    );

                  return (
                    <div
                      key={pageNum}
                      className="bg-white border border-slate-200 rounded-lg p-2 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                        <span>
                          Page {pageNum} ({Math.round(dim.width)}×
                          {Math.round(dim.height)}pt)
                        </span>
                        <span>{pageLines.length} geometric lines</span>
                      </div>
                      <div className="relative w-full aspect-[612/792] bg-slate-50 border border-slate-200/80 rounded overflow-hidden">
                        {pageLines.map((gl) => {
                          const sec = findSectionForLine(
                            gl.lineIndex,
                            artifacts.detectedSections
                          );
                          const styleMeta =
                            SECTION_COLOR_CLASSES[sec] ||
                            SECTION_COLOR_CLASSES.header;
                          const leftPct = Math.max(
                            0,
                            Math.min(96, (gl.x / (dim.width || 612)) * 100)
                          );
                          const widthPct = Math.max(
                            4,
                            Math.min(
                              100 - leftPct,
                              (gl.width / (dim.width || 612)) * 100
                            )
                          );
                          const topPct = Math.max(
                            1,
                            Math.min(
                              97,
                              ((dim.height - gl.y) / (dim.height || 792)) * 100
                            )
                          );

                          return (
                            <div
                              key={`${gl.pageNumber}-${gl.lineIndex}`}
                              title={`L${gl.lineIndex + 1} [${sec}] (${gl.fontName}, ${gl.height}pt${gl.isBold ? ', bold' : ''}): ${gl.text}`}
                              style={{
                                left: `${leftPct}%`,
                                top: `${topPct}%`,
                                width: `${widthPct}%`,
                              }}
                              className={`absolute h-[11px] px-0.5 text-[7px] leading-[10px] truncate border-l-2 ${styleMeta.border} ${styleMeta.bg} text-slate-900 font-mono`}
                            >
                              {gl.text}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 2: Detected Section Boundaries & Statuses */}
          {activeTab === 'boundaries' && (
            <div className="space-y-2.5 max-h-64 overflow-y-auto studio-scroll text-[11px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.values(diagnostics.sectionStatuses).map((rep) => (
                  <div
                    key={rep.section}
                    className="p-2 rounded-lg bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-[#0F172A] dark:text-[#F1F5F9] capitalize">
                        {rep.section}
                      </div>
                      <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1]">
                        Items: {rep.itemCount} · Heading{' '}
                        {rep.boundaryFound ? 'detected' : 'absent'}
                      </div>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${
                        rep.status === 'PARSED'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#38D9A9] border border-emerald-200 dark:border-emerald-800/60'
                          : rep.status === 'SECTION_NOT_FOUND'
                            ? 'bg-slate-100 dark:bg-[#18223A] text-slate-600 dark:text-[#CBD5E1] border border-slate-200 dark:border-[#243049]'
                            : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-[#FF6B6B] border border-red-200 dark:border-red-900/60'
                      }`}
                    >
                      {rep.status}
                    </span>
                  </div>
                ))}
              </div>
              {artifacts.detectedSections.length > 0 && (
                <div className="bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg divide-y divide-slate-100 dark:divide-[#243049]">
                  {artifacts.detectedSections.map((b, idx) => (
                    <div
                      key={`${b.section}-${idx}`}
                      className="px-3 py-1.5 flex items-center justify-between gap-2 font-mono text-[10px]"
                    >
                      <span className="font-bold text-[#0F172A] dark:text-[#F1F5F9] uppercase">
                        {b.section}
                      </span>
                      <span className="truncate text-[#475569] dark:text-[#CBD5E1] flex-1">
                        &ldquo;{b.rawHeadingText}&rdquo;
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">
                        p.{b.pageNumber} · L{b.startLineIndex + 1}–
                        {b.endLineIndex + 1} ({b.detectionSource})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Raw Text */}
          {activeTab === 'raw' && (
            <pre className="p-3 text-[11px] font-mono text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg max-h-56 overflow-y-auto studio-scroll whitespace-pre-wrap leading-relaxed">
              {parsedImport.rawText}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
