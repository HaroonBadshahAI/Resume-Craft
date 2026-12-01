import React, { useState } from 'react';
import { useResumeStore } from '../../../lib/resume/store';
import {
  DEFAULT_SECTION_ORDER,
  ReorderableSectionId,
} from '../../../lib/resume/types';
import { PersonalSection } from './PersonalSection';
import { ExperienceSection } from './ExperienceSection';
import { EducationSection } from './EducationSection';
import { SkillsAndLanguagesSection } from './SkillsAndLanguagesSection';
import { ProjectsAndCertificationsSection } from './ProjectsAndCertificationsSection';
import { ATSReadiness } from '../ATSReadiness';
import {
  FileUp,
  CheckCircle2,
  GripVertical,
  ArrowLeft,
  ArrowRight,
  X,
  RotateCcw,
  FilePlus2,
  PanelLeftClose,
} from 'lucide-react';

type EditorFilterTab =
  | 'all'
  | 'personal'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects';

const SECTION_TABS: Array<{ id: EditorFilterTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'personal', label: 'Personal' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects & Certs' },
];

const REORDERABLE_SECTION_LABELS: Record<ReorderableSectionId, string> = {
  experience: 'Experience',
  education: 'Education',
  projects: 'Projects & Certs',
};

interface ResumeEditorProps {
  onOpenImport?: () => void;
  onRequestSample?: () => void;
  onRequestNew?: () => void;
  onCollapseSidebar?: () => void;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  onOpenImport,
  onRequestSample,
  onRequestNew,
  onCollapseSidebar,
}) => {
  const [activeSection, setActiveSection] = useState<EditorFilterTab>('all');
  const [showImportBanner, setShowImportBanner] = useState(true);

  const resume = useResumeStore((s) => s.resume);
  const recentlyImportedHighlight = useResumeStore(
    (s) => s.recentlyImportedHighlight
  );
  const sectionOrder = useResumeStore(
    (s) => s.resume.sectionOrder || DEFAULT_SECTION_ORDER
  );
  const reorderSections = useResumeStore((s) => s.reorderSections);

  const [draggedSecIdx, setDraggedSecIdx] = useState<number | null>(null);
  const [dragOverSecIdx, setDragOverSecIdx] = useState<number | null>(null);

  const getTabCount = (id: EditorFilterTab): number | null => {
    switch (id) {
      case 'experience':
        return resume.experience.length;
      case 'education':
        return resume.education.length;
      case 'skills':
        return resume.skills.length;
      case 'projects':
        return resume.projects.length + resume.certifications.length;
      default:
        return null;
    }
  };

  const handleSectionDragStart = (
    e: React.DragEvent<HTMLElement>,
    index: number
  ) => {
    setDraggedSecIdx(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/x-resume-section', String(index));
  };

  const handleSectionDragOver = (
    e: React.DragEvent<HTMLElement>,
    index: number
  ) => {
    if (draggedSecIdx === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSecIdx !== index) {
      setDragOverSecIdx(index);
    }
  };

  const handleSectionDrop = (
    e: React.DragEvent<HTMLElement>,
    targetIndex: number
  ) => {
    if (draggedSecIdx === null) return;
    e.preventDefault();
    if (draggedSecIdx !== targetIndex) {
      reorderSections(draggedSecIdx, targetIndex);
    }
    setDraggedSecIdx(null);
    setDragOverSecIdx(null);
  };

  const handleSectionDragEnd = () => {
    setDraggedSecIdx(null);
    setDragOverSecIdx(null);
  };

  const renderSectionById = (sectionId: ReorderableSectionId) => {
    switch (sectionId) {
      case 'experience':
        return <ExperienceSection />;
      case 'education':
        return <EducationSection />;
      case 'projects':
        return <ProjectsAndCertificationsSection />;
    }
  };

  return (
    <div
      data-testid="resume-editor-panel"
      className="relative min-h-0 flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden"
    >
      {/* Sticky Underline Section Navigation Bar */}
      <div className="sticky top-0 z-10 px-4 lg:px-5 bg-white border-b border-slate-200/90 flex items-center justify-between gap-2 shrink-0">
        <div
          className="flex-1 min-w-0 flex items-center gap-4 overflow-x-auto"
          role="tablist"
          aria-label="Resume editor sections"
        >
          {SECTION_TABS.map((tab) => {
            const isActive = activeSection === tab.id;
            const count = getTabCount(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSection(tab.id)}
                className={`relative py-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border-b-2 -mb-[1px] ${
                  isActive
                    ? 'border-slate-950 text-slate-950'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                {count !== null && count > 0 && (
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isActive ? 'text-slate-700' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {onCollapseSidebar && (
          <button
            type="button"
            data-testid="collapse-editor-btn"
            onClick={onCollapseSidebar}
            title="Collapse edit sidebar"
            aria-label="Collapse edit sidebar"
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-950 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
            <span>Hide</span>
          </button>
        )}
      </div>

      {/* Scrollable Editor Canvas */}
      <div
        data-testid="resume-editor-scroll-container"
        className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain studio-scroll p-4 sm:p-5 space-y-4"
      >
        {/* ATS Readiness Scorecard & Actionable Suggestions */}
        <ATSReadiness />

        {/* Dismissible Onboarding Import Strip */}
        {onOpenImport && showImportBanner && (
          <div
            data-testid="onboarding-import-card"
            className="px-4 py-3 rounded-xl bg-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-semibold text-slate-900">
                Already have a resume? Upload it and redesign it in seconds.
              </p>
              <p className="text-[11px] text-slate-500">
                PDF (text &amp; scanned OCR) · Word (.docx) · Markdown (.md) · Plain Text (.txt)
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenImport}
                data-testid="import-existing-resume-button"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200/80 border border-slate-200/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileUp className="w-3.5 h-3.5 text-indigo-600" />
                <span>Import Existing Resume</span>
              </button>
              <button
                type="button"
                onClick={() => setShowImportBanner(false)}
                aria-label="Dismiss import prompt"
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Section Order Rail (visible in All view) */}
        {activeSection === 'all' && (
          <div
            data-testid="section-reorder-bar"
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
              Section Order
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {sectionOrder.map((secId, idx) => {
                const isDragging = draggedSecIdx === idx;
                const isDragOver =
                  dragOverSecIdx === idx && draggedSecIdx !== idx;
                return (
                  <div
                    key={secId}
                    data-testid={`section-order-pill-${secId}`}
                    draggable
                    onDragStart={(e) => handleSectionDragStart(e, idx)}
                    onDragOver={(e) => handleSectionDragOver(e, idx)}
                    onDrop={(e) => handleSectionDrop(e, idx)}
                    onDragEnd={handleSectionDragEnd}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-medium select-none cursor-grab active:cursor-grabbing transition-all ${
                      isDragging
                        ? 'opacity-50 border-slate-400 bg-slate-100'
                        : isDragOver
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                          : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <GripVertical className="w-3 h-3 text-slate-400" />
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span className="text-[11px] font-semibold">
                      {REORDERABLE_SECTION_LABELS[secId]}
                    </span>
                    <div className="flex items-center gap-0.5 ml-0.5 pl-1 border-l border-slate-200">
                      <button
                        type="button"
                        disabled={idx === 0}
                        data-testid={`move-section-left-${secId}`}
                        onClick={() => reorderSections(idx, idx - 1)}
                        aria-label={`Move ${REORDERABLE_SECTION_LABELS[secId]} earlier`}
                        className="p-0.5 text-slate-400 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sectionOrder.length - 1}
                        data-testid={`move-section-right-${secId}`}
                        onClick={() => reorderSections(idx, idx + 1)}
                        aria-label={`Move ${REORDERABLE_SECTION_LABELS[secId]} later`}
                        className="p-0.5 text-slate-400 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Highlight banner when sections were just populated from import */}
        {recentlyImportedHighlight && (
          <div
            data-testid="imported-sections-highlight-banner"
            className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2 transition-opacity"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Editor populated from your uploaded resume. Review or customize any field below.
            </span>
          </div>
        )}

        <div
          className={`space-y-5 rounded-2xl transition-shadow duration-200 ${
            recentlyImportedHighlight
              ? 'ring-2 ring-indigo-500/40 ring-offset-4 ring-offset-[#F8FAFC]'
              : ''
          }`}
        >
          {(activeSection === 'all' || activeSection === 'personal') && (
            <PersonalSection />
          )}

          {activeSection === 'all' ? (
            <>
              {sectionOrder.map((secId, idx) => (
                <div
                  key={secId}
                  data-testid={`editor-ordered-section-${secId}`}
                  onDragOver={(e) => handleSectionDragOver(e, idx)}
                  onDrop={(e) => handleSectionDrop(e, idx)}
                  className={
                    dragOverSecIdx === idx && draggedSecIdx !== idx
                      ? 'ring-2 ring-indigo-600/30 rounded-2xl'
                      : ''
                  }
                >
                  {renderSectionById(secId)}
                </div>
              ))}
              <SkillsAndLanguagesSection />
            </>
          ) : (
            <>
              {activeSection === 'experience' && <ExperienceSection />}
              {activeSection === 'education' && <EducationSection />}
              {activeSection === 'skills' && <SkillsAndLanguagesSection />}
              {activeSection === 'projects' && (
                <ProjectsAndCertificationsSection />
              )}
            </>
          )}
        </div>

        {/* Mobile Quick Data Actions (keeps sticky header compact) */}
        {(onRequestSample || onRequestNew) && (
          <div className="md:hidden pt-2 pb-4 flex items-center justify-between gap-2 border-t border-slate-200/80">
            {onRequestSample && (
              <button
                type="button"
                onClick={onRequestSample}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Load Sample</span>
              </button>
            )}
            {onRequestNew && (
              <button
                type="button"
                onClick={onRequestNew}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-slate-500" />
                <span>New Blank</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
