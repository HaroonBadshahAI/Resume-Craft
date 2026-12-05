import React, { useEffect, useState } from 'react';
import {
  ACCENT_COLORS,
  DEFAULT_SECTION_ORDER,
  ReorderableSectionId,
  TEMPLATE_DEFINITIONS,
  TemplateCategory,
  TemplateId,
} from '../../lib/resume/types';
import {
  READY_TO_USE_STARTER_RESUMES,
  getAccentPalette,
} from '../../lib/resume/sample-data';
import {
  getContrastTextColor,
  isValidHexColor,
  normalizeHexColor,
} from '../../lib/resume/color-utils';
import { useResumeStore } from '../../lib/resume/store';
import { TemplateMiniThumbnail } from './TemplateMiniThumbnail';
import {
  ArrowDown,
  ArrowUp,
  Check,
  GripVertical,
  Maximize2,
  PanelLeftClose,
  Shuffle,
  Sparkles,
} from 'lucide-react';

type DesignFilter = 'all' | TemplateCategory;

const SHUFFLE_COLORS = [
  '#4F46E5',
  '#2563EB',
  '#0D9488',
  '#059669',
  '#15803D',
  '#334155',
  '#9F1239',
  '#DC2626',
  '#C2410C',
  '#B45309',
  '#7C3AED',
  '#DB2777',
  '#0284C7',
  '#0F766E',
  '#4338CA',
];

const REORDERABLE_SECTION_LABELS: Record<ReorderableSectionId, string> = {
  experience: 'Work Experience',
  education: 'Education',
  projects: 'Projects & Certifications',
};

interface DesignStudioPanelProps {
  onCollapseSidebar?: () => void;
  onOpenFullGalleryModal?: () => void;
}

export const DesignStudioPanel: React.FC<DesignStudioPanelProps> = ({
  onCollapseSidebar,
  onOpenFullGalleryModal,
}) => {
  const resume = useResumeStore((s) => s.resume);
  const selectedTemplate = resume.selectedTemplate;
  const accentColor = resume.accentColor;
  const sectionOrder = resume.sectionOrder || DEFAULT_SECTION_ORDER;
  const setTemplate = useResumeStore((s) => s.setTemplate);
  const setAccentColor = useResumeStore((s) => s.setAccentColor);
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const loadStarterPreset = useResumeStore((s) => s.loadStarterPreset);

  const [categoryFilter, setCategoryFilter] = useState<DesignFilter>('all');
  const [hexDraft, setHexDraft] = useState(accentColor);
  const [hexError, setHexError] = useState('');
  const [draggedSecIdx, setDraggedSecIdx] = useState<number | null>(null);
  const [dragOverSecIdx, setDragOverSecIdx] = useState<number | null>(null);

  useEffect(() => {
    setHexDraft(accentColor);
    setHexError('');
  }, [accentColor]);

  const activePalette = getAccentPalette(accentColor);

  const handleHexChange = (raw: string) => {
    setHexDraft(raw);
    const cleaned = raw.trim();
    if (!cleaned) {
      setHexError('Enter a 3- or 6-digit hex code');
      return;
    }
    if (isValidHexColor(cleaned)) {
      setHexError('');
      setAccentColor(normalizeHexColor(cleaned));
    } else {
      setHexError('Use #RGB or #RRGGBB (e.g. #2563EB)');
    }
  };

  const handleShuffleColor = () => {
    const candidates = SHUFFLE_COLORS.filter(
      (hex) => hex.toUpperCase() !== activePalette.hex.toUpperCase()
    );
    const pick =
      candidates[Math.floor(Math.random() * candidates.length)] || '#2563EB';
    setAccentColor(pick);
  };

  const filteredTemplates =
    categoryFilter === 'all'
      ? TEMPLATE_DEFINITIONS
      : TEMPLATE_DEFINITIONS.filter((t) => t.category === categoryFilter);

  const filterTabs: Array<{ id: DesignFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: TEMPLATE_DEFINITIONS.length },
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
  ];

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

  return (
    <div
      data-testid="design-studio-panel"
      className="relative min-h-0 flex-1 flex flex-col bg-[#FAFAF7] dark:bg-[#0B1020] overflow-hidden"
    >
      {/* Sticky Panel Header (Desktop) */}
      <div className="hidden lg:flex lg:sticky lg:top-0 z-10 h-11 px-4 lg:px-5 bg-white dark:bg-[#121A2E] border-b border-[#E5E7EB] dark:border-[#243049] items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight truncate">
            Design &amp; Appearance
          </h2>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
            ·
          </span>
          <span className="text-xs text-[#475569] dark:text-[#CBD5E1] truncate">
            Live preview updates as you customize
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenFullGalleryModal && (
            <button
              type="button"
              data-testid="open-templates-btn"
              onClick={onOpenFullGalleryModal}
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Expanded View</span>
            </button>
          )}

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
      </div>

      {/* Scrollable Design Controls */}
      <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain studio-scroll p-4 sm:p-5 space-y-5">
        {/* 1. ACCENT COLOR STUDIO */}
        <section
          aria-labelledby="design-color-heading"
          data-testid="design-color-section"
          className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3
                id="design-color-heading"
                className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight"
              >
                Accent Color
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                Choose a curated palette or pick any custom hex color for headings and accents.
              </p>
            </div>

            <button
              type="button"
              data-testid="random-accent-color-button"
              onClick={handleShuffleColor}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200/80 dark:hover:bg-[#243049] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
              <span>Shuffle</span>
            </button>
          </div>

          {/* 12 Curated Designer Presets */}
          <div className="grid grid-cols-6 gap-2.5">
            {ACCENT_COLORS.map((color) => {
              const isSelected =
                activePalette.hex.toUpperCase() === color.hex.toUpperCase();
              return (
                <button
                  key={color.id}
                  type="button"
                  data-testid={`preset-color-${color.id}`}
                  onClick={() => setAccentColor(color.hex)}
                  title={`${color.name} (${color.hex})`}
                  aria-label={`Select accent color ${color.name} ${color.hex}`}
                  aria-pressed={isSelected}
                  className={`h-9 rounded-lg flex items-center justify-center transition-transform cursor-pointer border ${
                    isSelected
                      ? 'ring-2 ring-offset-2 ring-[#0F172A] dark:ring-[#F1F5F9] dark:ring-offset-[#121A2E] border-slate-900/20 scale-[1.03]'
                      : 'border-black/10 hover:scale-[1.04]'
                  }`}
                  style={{ backgroundColor: color.hex }}
                >
                  {isSelected && (
                    <Check
                      className="w-4 h-4 stroke-[2.75]"
                      style={{ color: getContrastTextColor(color.hex) }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom Color Spectrum & Hex Input */}
          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#243049] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="design-custom-hex-input"
                className="font-medium text-[#475569] dark:text-[#CBD5E1]"
              >
                Custom Color &amp; Hex Code
              </label>
              <span className="font-mono text-[11px] text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                Active: {activePalette.name === activePalette.hex ? 'Custom' : activePalette.name} ·{' '}
                {activePalette.hex}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <label
                className="relative w-11 h-9 rounded-lg border border-[#E5E7EB] dark:border-[#243049] overflow-hidden cursor-pointer shrink-0 flex items-center justify-center"
                title="Open color spectrum picker"
                style={{ backgroundColor: activePalette.hex }}
              >
                <input
                  type="color"
                  aria-label="Custom color spectrum picker"
                  data-testid="custom-color-input"
                  value={activePalette.hex}
                  onInput={(e) =>
                    setAccentColor((e.target as HTMLInputElement).value)
                  }
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </label>

              <input
                id="design-custom-hex-input"
                type="text"
                data-testid="custom-hex-input"
                value={hexDraft}
                onChange={(e) => handleHexChange(e.target.value)}
                placeholder="#4F46E5"
                spellCheck={false}
                maxLength={7}
                className="flex-1 h-9 px-3 text-xs font-mono uppercase rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#0B1020] focus:bg-white dark:focus:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors"
              />
            </div>

            {hexError && (
              <p className="text-xs font-medium text-[#E03131] dark:text-[#FF6B6B]" role="alert">
                {hexError}
              </p>
            )}
          </div>
        </section>

        {/* 2. RESUME TEMPLATES */}
        <section
          aria-labelledby="design-templates-heading"
          data-testid="design-templates-section"
          className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3
                id="design-templates-heading"
                className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight"
              >
                Templates
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                Switch layouts anytime without losing your content.
              </p>
            </div>

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Template categories"
              className="inline-flex items-center gap-0.5 p-0.5 bg-[#F3F4F0] dark:bg-[#18223A] rounded-lg self-start sm:self-auto shrink-0"
            >
              {filterTabs.map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`design-template-filter-${tab.id}`}
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                        : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
            {filteredTemplates.map((tpl) => {
              const isSelected = selectedTemplate === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  data-testid={`template-card-${tpl.id}`}
                  aria-pressed={isSelected}
                  onClick={() => setTemplate(tpl.id as TemplateId)}
                  className={`group h-full text-left rounded-xl border p-2.5 flex flex-col justify-between gap-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#3B5BDB] dark:border-[#748FFC] bg-[#F3F4F0]/70 dark:bg-[#18223A] ring-1 ring-[#3B5BDB] dark:ring-[#748FFC]'
                      : 'border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] hover:border-[#3B5BDB]/60 dark:hover:border-[#748FFC]/60'
                  }`}
                >
                  <TemplateMiniThumbnail
                    id={tpl.id}
                    accentColor={accentColor}
                    previewData={resume}
                    compact
                  />

                  <div className="flex items-center justify-between gap-2 min-w-0 px-0.5 pt-0.5">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {tpl.name}
                      </div>
                      <div className="text-[11px] text-[#475569] dark:text-[#CBD5E1] mt-0.5 truncate">
                        {tpl.badge} · {tpl.category}
                      </div>
                    </div>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#748FFC] whitespace-nowrap shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. SECTION ORDER */}
        <section
          aria-labelledby="design-order-heading"
          data-testid="section-reorder-bar"
          className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] p-5 space-y-3"
        >
          <div>
            <h3
              id="design-order-heading"
              className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight"
            >
              Section Order
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
              Drag or use arrows to arrange how Experience, Education, and Projects appear on your resume.
            </p>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-t border-[#E5E7EB] dark:border-[#243049]">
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
                  className={`py-2.5 flex items-center justify-between gap-3 select-none cursor-grab active:cursor-grabbing transition-colors ${
                    isDragging
                      ? 'opacity-50 bg-[#F3F4F0] dark:bg-[#18223A]'
                      : isDragOver
                        ? 'bg-indigo-50/50 dark:bg-indigo-950/30'
                        : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                      {REORDERABLE_SECTION_LABELS[secId]}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      data-testid={`move-section-left-${secId}`}
                      onClick={() => reorderSections(idx, idx - 1)}
                      aria-label={`Move ${REORDERABLE_SECTION_LABELS[secId]} up`}
                      className="p-1.5 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] disabled:opacity-25 rounded-md transition-colors cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sectionOrder.length - 1}
                      data-testid={`move-section-right-${secId}`}
                      onClick={() => reorderSections(idx, idx + 1)}
                      aria-label={`Move ${REORDERABLE_SECTION_LABELS[secId]} down`}
                      className="p-1.5 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] disabled:opacity-25 rounded-md transition-colors cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. ROLE-TAILORED STARTER PROFILES */}
        <section
          aria-labelledby="design-starters-heading"
          className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] p-5 space-y-3"
        >
          <div>
            <h3
              id="design-starters-heading"
              className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight"
            >
              Role-Tailored Starter Resumes
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
              Load a complete sample profile paired with its recommended layout and palette.
            </p>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-t border-[#E5E7EB] dark:border-[#243049]">
            {READY_TO_USE_STARTER_RESUMES.map((preset) => (
              <div
                key={preset.id}
                data-testid={`starter-preset-${preset.id}`}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                    {preset.roleTitle}
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#CBD5E1] mt-0.5 truncate">
                    {preset.categoryLabel} · {preset.recommendedTemplateName}
                  </div>
                </div>

                <button
                  type="button"
                  data-testid={`apply-starter-${preset.id}`}
                  onClick={() => loadStarterPreset(preset.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-[#3B5BDB] hover:text-white dark:hover:bg-[#748FFC] dark:hover:text-[#0B1020] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Load</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
