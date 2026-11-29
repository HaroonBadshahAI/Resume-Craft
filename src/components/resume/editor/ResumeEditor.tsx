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
import {
  FileUp,
  CheckCircle2,
  GripVertical,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';

type EditorFilterTab =
  | 'all'
  | 'personal'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects';

const SECTION_TABS: Array<{ id: EditorFilterTab; label: string }> = [
  { id: 'all', label: 'All Sections' },
  { id: 'personal', label: 'Personal' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills & Languages' },
  { id: 'projects', label: 'Projects & Certs' },
];

const REORDERABLE_SECTION_LABELS: Record<ReorderableSectionId, string> = {
  experience: 'Work Experience',
  education: 'Education',
  projects: 'Projects & Certs',
};

interface ResumeEditorProps {
  onOpenImport?: () => void;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({ onOpenImport }) => {
  const [activeSection, setActiveSection] = useState<EditorFilterTab>('all');
  const recentlyImportedHighlight = useResumeStore(
    (s) => s.recentlyImportedHighlight
  );
  const sectionOrder = useResumeStore(
    (s) => s.resume.sectionOrder || DEFAULT_SECTION_ORDER
  );
  const reorderSections = useResumeStore((s) => s.reorderSections);

  const [draggedSecIdx, setDraggedSecIdx] = useState<number | null>(null);
  const [dragOverSecIdx, setDragOverSecIdx] = useState<number | null>(null);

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
      {/* Sticky Section Navigation Bar */}
      <div className="sticky top-0 z-10 px-4 py-2.5 bg-white border-b border-slate-200 shrink-0">
        <div
          className="flex items-center gap-1 overflow-x-auto"
          role="tablist"
          aria-label="Resume editor sections"
        >
          {SECTION_TABS.map((tab) => {
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSection(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Editor Cards */}
      <div
        data-testid="resume-editor-scroll-container"
        className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-5 space-y-6"
      >
        {/* Onboarding Import Existing Resume Card */}
        {onOpenImport && (
          <div
            data-testid="onboarding-import-card"
            className="p-4 rounded-xl bg-white border border-indigo-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-slate-900">
                Already have a resume? Upload it and redesign it in seconds.
              </p>
              <p className="text-[11px] text-slate-500">
                Supports PDF (.pdf, including scanned/image PDFs), Word (.docx), Markdown (.md), and Text (.txt) · 100% browser-side
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenImport}
              data-testid="import-existing-resume-button"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileUp className="w-3.5 h-3.5 text-indigo-600" />
              <span>Import Existing Resume</span>
            </button>
          </div>
        )}

        {/* Drag-and-Drop Section Order Bar (visible in All Sections view) */}
        {activeSection === 'all' && (
          <div
            data-testid="section-reorder-bar"
            className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="text-xs font-semibold text-slate-700">
              Reorder Sections (Drag & Drop):
            </div>
            <div className="flex flex-wrap items-center gap-2">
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
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold select-none cursor-grab active:cursor-grabbing transition-all ${
                      isDragging
                        ? 'opacity-50 border-indigo-400 bg-indigo-50'
                        : isDragOver
                          ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600/20 text-indigo-900'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <GripVertical className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {idx + 1}. {REORDERABLE_SECTION_LABELS[secId]}
                    </span>
                    <div className="flex items-center gap-0.5 ml-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        data-testid={`move-section-left-${secId}`}
                        onClick={() => reorderSections(idx, idx - 1)}
                        aria-label={`Move ${REORDERABLE_SECTION_LABELS[secId]} earlier`}
                        className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sectionOrder.length - 1}
                        data-testid={`move-section-right-${secId}`}
                        onClick={() => reorderSections(idx, idx + 1)}
                        aria-label={`Move ${REORDERABLE_SECTION_LABELS[secId]} later`}
                        className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-25 cursor-pointer"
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

        {/* Brief highlight banner when sections were just populated */}
        {recentlyImportedHighlight && (
          <div
            data-testid="imported-sections-highlight-banner"
            className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2 transition-opacity"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Editor sections populated from your imported resume. Review and customize any field below.
            </span>
          </div>
        )}

        <div
          className={`space-y-6 rounded-xl transition-shadow duration-200 ${
            recentlyImportedHighlight
              ? 'ring-2 ring-indigo-500/50 ring-offset-4 ring-offset-[#F8FAFC]'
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
                      ? 'ring-2 ring-indigo-600/30 rounded-xl'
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
      </div>
    </div>
  );
};
