import React, { useEffect, useState } from 'react';
import {
  TEMPLATE_DEFINITIONS,
  TemplateId,
  TemplateCategory,
} from '../../lib/resume/types';
import { READY_TO_USE_STARTER_RESUMES } from '../../lib/resume/sample-data';
import { useResumeStore } from '../../lib/resume/store';
import { AccentColorPicker } from './AccentColorPicker';
import { TemplateMiniThumbnail } from './TemplateMiniThumbnail';
import { X, Check, Sparkles, LayoutGrid } from 'lucide-react';

interface TemplateGalleryProps {
  isOpen: boolean;
  onClose: () => void;
}

type GalleryFilter = 'all' | TemplateCategory | 'starters';

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  isOpen,
  onClose,
}) => {
  const resume = useResumeStore((s) => s.resume);
  const selectedTemplate = resume.selectedTemplate;
  const accentColor = resume.accentColor;
  const setTemplate = useResumeStore((s) => s.setTemplate);
  const loadStarterPreset = useResumeStore((s) => s.loadStarterPreset);
  const addToast = useResumeStore((s) => s.addToast);

  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');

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

  if (!isOpen) return null;

  const handleSelect = (id: TemplateId, name: string) => {
    setTemplate(id);
    addToast({
      type: 'success',
      title: `Switched to ${name}`,
      description:
        'Your resume content has been preserved with the new layout.',
    });
    onClose();
  };

  const handleApplyStarter = (presetId: string) => {
    loadStarterPreset(presetId);
    onClose();
  };

  const filteredTemplates =
    activeFilter === 'all' || activeFilter === 'starters'
      ? TEMPLATE_DEFINITIONS
      : TEMPLATE_DEFINITIONS.filter((t) => t.category === activeFilter);

  const filterButtons: { id: GalleryFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All Templates', count: TEMPLATE_DEFINITIONS.length },
    {
      id: 'professional',
      label: 'Professional',
      count: TEMPLATE_DEFINITIONS.filter((t) => t.category === 'professional')
        .length,
    },
    {
      id: 'modern',
      label: 'Modern',
      count: TEMPLATE_DEFINITIONS.filter((t) => t.category === 'modern').length,
    },
    {
      id: 'creative',
      label: 'Creative',
      count: TEMPLATE_DEFINITIONS.filter((t) => t.category === 'creative')
        .length,
    },
    {
      id: 'starters',
      label: 'Ready-to-Use Role Resumes',
      count: READY_TO_USE_STARTER_RESUMES.length,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-gallery-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] shadow-2xl max-w-6xl w-full overflow-hidden my-6 flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#243049] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="template-gallery-title"
              className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight"
            >
              Resume Templates &amp; Industry Starters
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
              Switch between {TEMPLATE_DEFINITIONS.length} Professional, Modern, and Creative layouts anytime — or load a role-tailored starter resume.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Template Gallery"
            className="p-2 rounded-lg text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-[#18223A] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar + Live Accent Color Picker */}
        <div className="px-6 py-3 bg-[#FAFAF7] dark:bg-[#0B1020]/70 border-b border-[#E5E7EB] dark:border-[#243049] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex items-center gap-1 bg-slate-200/60 dark:bg-[#18223A] p-1 rounded-lg overflow-x-auto max-w-full">
            {filterButtons.map((tab) => {
              const isActive = activeFilter === tab.id;
              const isStarterTab = tab.id === 'starters';
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`gallery-filter-${tab.id}`}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                      : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {isStarterTab ? (
                    <Sparkles className="w-3.5 h-3.5 text-[#3B5BDB] dark:text-[#748FFC]" />
                  ) : (
                    <LayoutGrid className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  )}
                  <span>{tab.label}</span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <AccentColorPicker
            align="right"
            triggerTestId="gallery-accent-color-picker-trigger"
          />
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto studio-scroll space-y-8 min-h-0 flex-1">
          {/* Templates Grid */}
          {activeFilter !== 'starters' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {filteredTemplates.map((tpl) => {
                const isSelected = selectedTemplate === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    data-testid={`template-card-${tpl.id}`}
                    onClick={() => handleSelect(tpl.id, tpl.name)}
                    className={`group h-full rounded-xl border p-3.5 flex flex-col justify-between gap-3.5 transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-[#3B5BDB] dark:border-[#748FFC] bg-[#F3F4F0]/60 dark:bg-[#18223A] ring-1 ring-[#3B5BDB] dark:ring-[#748FFC]'
                        : 'border-[#E5E7EB] dark:border-[#243049] hover:border-[#3B5BDB]/60 dark:hover:border-[#748FFC]/60 bg-white dark:bg-[#121A2E] hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="space-y-3">
                      <TemplateMiniThumbnail
                        id={tpl.id}
                        accentColor={accentColor}
                        previewData={resume}
                      />

                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                          <span className="font-mono uppercase tracking-wider font-semibold text-[#3B5BDB] dark:text-[#748FFC] truncate">
                            {tpl.category}
                          </span>
                          <span className="truncate">{tpl.badge}</span>
                        </div>
                        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                          {tpl.name}
                        </h3>
                        <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed line-clamp-2 min-h-[2.4rem]">
                          {tpl.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(tpl.id, tpl.name);
                      }}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#3B5BDB] text-white dark:bg-[#748FFC] dark:text-[#0B1020]'
                          : 'bg-slate-900 dark:bg-[#18223A] text-white dark:text-[#F1F5F9] hover:bg-slate-800 dark:hover:bg-[#243049]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Selected Template</span>
                        </>
                      ) : (
                        <span>Use {tpl.name}</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ready-to-Use Industry Starter Resumes Section */}
          {(activeFilter === 'all' || activeFilter === 'starters') && (
            <div className="space-y-4 pt-2 border-t border-[#E5E7EB] dark:border-[#243049]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#3B5BDB] dark:text-[#748FFC]" />
                    <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      Ready-to-Use Industry Starter Resumes
                    </h3>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                    Load a complete, role-tailored sample resume paired with its ideal template and color palette.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {READY_TO_USE_STARTER_RESUMES.map((preset) => (
                  <div
                    key={preset.id}
                    data-testid={`starter-preset-${preset.id}`}
                    className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] hover:border-slate-400 dark:hover:border-slate-500 p-4 flex flex-col justify-between gap-4 transition-all duration-150"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                        <span className="font-semibold text-[#3B5BDB] dark:text-[#748FFC]">
                          {preset.categoryLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span>{preset.recommendedTemplateName}</span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                          {preset.roleTitle}
                        </h4>
                        <p className="text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                          {preset.data.personal.fullName} ·{' '}
                          {preset.data.personal.location}
                        </p>
                        <p className="text-xs text-[#475569] dark:text-[#CBD5E1]/90 mt-1.5 leading-relaxed">
                          {preset.description}
                        </p>
                      </div>

                      <p className="text-[11px] text-slate-400 dark:text-slate-400 pt-1 truncate">
                        {preset.data.skills.slice(0, 4).join(' · ')}
                      </p>
                    </div>

                    <button
                      type="button"
                      data-testid={`apply-starter-${preset.id}`}
                      onClick={() => handleApplyStarter(preset.id)}
                      className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#18223A] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#3B5BDB] hover:text-white dark:hover:bg-[#748FFC] dark:hover:text-[#0B1020] transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Use Starter Resume</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
