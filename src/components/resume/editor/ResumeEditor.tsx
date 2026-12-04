import React, { useEffect, useState } from 'react';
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
  CheckCircle2,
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

export interface FocusSectionRequest {
  sectionId: string;
  nonce: number;
}

interface ResumeEditorProps {
  onRequestSample?: () => void;
  onRequestNew?: () => void;
  onCollapseSidebar?: () => void;
  focusSectionRequest?: FocusSectionRequest | null;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  onRequestSample,
  onRequestNew,
  onCollapseSidebar,
  focusSectionRequest,
}) => {
  const [activeSection, setActiveSection] = useState<EditorFilterTab>('all');

  const resume = useResumeStore((s) => s.resume);
  const recentlyImportedHighlight = useResumeStore(
    (s) => s.recentlyImportedHighlight
  );
  const sectionOrder = useResumeStore(
    (s) => s.resume.sectionOrder || DEFAULT_SECTION_ORDER
  );

  useEffect(() => {
    if (!focusSectionRequest) return;
    setActiveSection('all');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(focusSectionRequest.sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('ring-2', 'ring-slate-900');
        window.setTimeout(() => {
          el.classList.remove('ring-2', 'ring-slate-900');
        }, 1600);
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusSectionRequest]);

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
      className="relative min-h-0 flex-1 flex flex-col bg-[#F8FAFC] overflow-y-auto overflow-x-hidden overscroll-contain studio-scroll lg:overflow-hidden"
    >
      {/* Underline Section Navigation Bar (scrolls on mobile, pinned on desktop) */}
      <div className="lg:sticky lg:top-0 z-10 h-11 px-4 lg:px-5 bg-white border-b border-slate-200/90 flex items-center justify-between gap-2 shrink-0">
        <div
          className="flex-1 min-w-0 flex items-center justify-between sm:justify-start gap-2.5 sm:gap-4 overflow-x-auto h-full"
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
                className={`relative h-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1 border-b-2 -mb-[1px] ${
                  isActive
                    ? 'border-slate-950 text-slate-950'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.id === 'projects' ? (
                  <>
                    <span className="sm:hidden">Projects</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </>
                ) : (
                  <span>{tab.label}</span>
                )}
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
            title="Collapse studio sidebar"
            aria-label="Collapse studio sidebar"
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
        className="relative lg:min-h-0 lg:flex-1 lg:overflow-y-auto overflow-x-hidden lg:overscroll-contain studio-scroll p-4 sm:p-5 space-y-5"
      >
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
              {sectionOrder.map((secId) => (
                <div key={secId} data-testid={`editor-ordered-section-${secId}`}>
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

        {/* Mobile Quick Data Actions */}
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

