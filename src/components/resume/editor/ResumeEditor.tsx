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
import { SidebarAtsWidget } from '../SidebarAtsWidget';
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
  onOpenAtsCheck?: () => void;
  focusSectionRequest?: FocusSectionRequest | null;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  onRequestSample,
  onRequestNew,
  onCollapseSidebar,
  onOpenAtsCheck,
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
        el.classList.add('ring-2', 'ring-[#3B5BDB]', 'dark:ring-[#748FFC]');
        const fields = Array.from(
          el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
            'input:not([type="file"]):not([type="hidden"]):not([type="checkbox"]):not([disabled]), textarea:not([disabled])'
          )
        );
        const targetField =
          fields.find((f) => !f.value.trim()) ||
          fields[0] ||
          el.querySelector<HTMLButtonElement>('button:not([disabled])');
        if (targetField) {
          targetField.focus({ preventScroll: true });
        }
        window.setTimeout(() => {
          el.classList.remove('ring-2', 'ring-[#3B5BDB]', 'dark:ring-[#748FFC]');
        }, 1600);
      }
    }, 90);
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
      className="relative min-h-0 flex-1 flex flex-col bg-[#FAFAF7] dark:bg-[#0B1020] overflow-y-auto overflow-x-hidden overscroll-contain studio-scroll lg:overflow-hidden"
    >
      {/* Underline Section Navigation Bar (scrolls on mobile, pinned on desktop) */}
      <div className="lg:sticky lg:top-0 z-10 h-11 px-3 sm:px-4 lg:px-5 bg-white dark:bg-[#121A2E] border-b border-[#E5E7EB] dark:border-[#243049] flex items-center justify-between gap-2 shrink-0">
        <div
          className="flex-1 min-w-0 flex items-center justify-between sm:justify-start gap-2 sm:gap-4 overflow-x-auto no-scrollbar h-full pr-1"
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
                className={`relative h-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1 border-b-2 -mb-[1px] ${
                  isActive
                    ? 'border-[#3B5BDB] dark:border-[#748FFC] text-[#0F172A] dark:text-[#F1F5F9]'
                    : 'border-transparent text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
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
                    className={`text-[10px] sm:text-[11px] font-mono tabular-nums ${
                      isActive
                        ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                        : 'text-slate-400 dark:text-slate-500'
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
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
            className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2 transition-opacity"
          >
            <CheckCircle2 className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
            <span>
              Editor populated from your uploaded resume. Review or customize any field below.
            </span>
          </div>
        )}

        {/* Live ATS Readiness Score Sidebar Widget */}
        {onOpenAtsCheck && (
          <SidebarAtsWidget
            onOpenAtsCheck={onOpenAtsCheck}
            onFocusSection={(sectionId) => {
              setActiveSection('all');
              window.setTimeout(() => {
                const el = document.getElementById(sectionId);
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 60);
            }}
          />
        )}

        <div
          className={`space-y-5 rounded-2xl transition-shadow duration-200 ${
            recentlyImportedHighlight
              ? 'ring-2 ring-[#3B5BDB]/40 dark:ring-[#748FFC]/40 ring-offset-4 ring-offset-[#FAFAF7] dark:ring-offset-[#0B1020]'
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
          <div className="md:hidden pt-2 pb-4 flex items-center justify-between gap-2 border-t border-[#E5E7EB] dark:border-[#243049]">
            {onRequestSample && (
              <button
                type="button"
                onClick={onRequestSample}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
                <span>Load Sample</span>
              </button>
            )}
            {onRequestNew && (
              <button
                type="button"
                onClick={onRequestNew}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
                <span>New Blank</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

