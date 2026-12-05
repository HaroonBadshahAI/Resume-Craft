import React from 'react';
import { CANONICAL_RESUME_SWATCHES } from '../../config/brand';
import { TEMPLATE_DEFINITIONS, TemplateCategory } from '../../lib/resume/types';

export type TemplateBrowserFilter = 'all' | TemplateCategory;

interface TemplateBrowserBarProps {
  filter: TemplateBrowserFilter;
  onFilterChange: (next: TemplateBrowserFilter) => void;
  accentHex: string;
  onAccentChange: (nextHex: string) => void;
  testIdPrefix?: string;
}

export const TEMPLATE_FILTER_TABS: Array<{
  id: TemplateBrowserFilter;
  label: string;
  count: number;
}> = [
  { id: 'all', label: 'All', count: TEMPLATE_DEFINITIONS.length },
  {
    id: 'professional',
    label: 'Professional',
    count: TEMPLATE_DEFINITIONS.filter((t) => t.category === 'professional').length,
  },
  {
    id: 'modern',
    label: 'Modern',
    count: TEMPLATE_DEFINITIONS.filter((t) => t.category === 'modern').length,
  },
  {
    id: 'creative',
    label: 'Creative',
    count: TEMPLATE_DEFINITIONS.filter((t) => t.category === 'creative').length,
  },
];

/**
 * Shared filter tablist + ink accent swatch selector used across Landing & /templates
 * to guarantee single-source consistency and zero duplicated controls.
 */
export const TemplateBrowserBar: React.FC<TemplateBrowserBarProps> = ({
  filter,
  onFilterChange,
  accentHex,
  onAccentChange,
  testIdPrefix = 'tpl-browser',
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-y border-[#E5E7EB] dark:border-[#243049]">
      <div
        role="tablist"
        aria-label="Template category filter"
        className="inline-flex items-center gap-1 overflow-x-auto studio-scroll"
      >
        {TEMPLATE_FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`${testIdPrefix}-tab-${tab.id}`}
              onClick={() => onFilterChange(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                active
                  ? 'bg-[#0F172A] text-white dark:bg-[#F1F5F9] dark:text-[#0B1020]'
                  : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1] whitespace-nowrap">
          Accent Ink
        </span>
        <div className="flex items-center gap-2" aria-label="Accent ink swatches">
          {CANONICAL_RESUME_SWATCHES.map((hex) => {
            const selected = accentHex.toLowerCase() === hex.toLowerCase();
            return (
              <button
                key={hex}
                type="button"
                aria-label={`Preview accent color ${hex}`}
                aria-pressed={selected}
                onClick={() => onAccentChange(hex)}
                className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                  selected
                    ? 'scale-115 ring-2 ring-offset-2 ring-[#0F172A] dark:ring-[#F1F5F9] dark:ring-offset-[#0B1020]'
                    : 'hover:scale-110'
                }`}
                style={{ backgroundColor: hex }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
