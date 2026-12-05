import React from 'react';
import { CANONICAL_RESUME_SWATCHES } from '../../config/brand';
import { TEMPLATE_DEFINITIONS, TemplateCategory } from '../../lib/resume/types';
import { Tabs, TabsList, TabsTrigger } from '../ui';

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
      <Tabs
        value={filter}
        onValueChange={(next) => onFilterChange(next as TemplateBrowserFilter)}
      >
        <TabsList
          variant="segmented"
          aria-label="Template category filter"
          className="overflow-x-auto no-scrollbar max-w-full"
        >
          {TEMPLATE_FILTER_TABS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              data-testid={`${testIdPrefix}-tab-${tab.id}`}
              className="tabular-nums"
            >
              {tab.label} ({tab.count})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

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
