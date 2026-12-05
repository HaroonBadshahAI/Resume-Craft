import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CANONICAL_RESUME_SWATCHES } from '../../../config/brand';
import { Link } from '../../../lib/router';
import { TEMPLATE_DEFINITIONS } from '../../../lib/resume/types';
import { ScaledResumeSheet } from '../../resume/ScaledResumeSheet';
import { HERO_PREVIEW_PRESETS, buildHeroPreviewResume } from './landing-data';

export const HeroLivePreview: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    HERO_PREVIEW_PRESETS[0].id
  );
  const [accentOverride, setAccentOverride] = useState<string | undefined>(
    undefined
  );

  const { preset, resume } = useMemo(
    () => buildHeroPreviewResume(selectedPresetId, undefined, accentOverride),
    [selectedPresetId, accentOverride]
  );

  const activeTemplateName =
    TEMPLATE_DEFINITIONS.find((t) => t.id === resume.selectedTemplate)?.name ||
    resume.selectedTemplate;

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    setAccentOverride(undefined);
  };

  return (
    <div
      data-testid="hero-live-preview"
      className="rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.18)] dark:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.65)] overflow-hidden"
    >
      {/* Top Studio Control Header */}
      <div className="px-3.5 sm:px-4 py-2.5 border-b border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] space-y-2.5">
        <div
          role="tablist"
          aria-label="Preview role preset"
          className="flex items-center gap-1 overflow-x-auto studio-scroll"
        >
          {HERO_PREVIEW_PRESETS.map((item) => {
            const active = item.id === preset.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`hero-preset-${item.id}`}
                onClick={() => handleSelectPreset(item.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F172A] text-white dark:bg-[#F1F5F9] dark:text-[#0B1020]'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <span className="font-mono text-[11px] text-[#475569] dark:text-[#CBD5E1] truncate">
            A4 Specimen · {activeTemplateName}
          </span>

          <div
            className="flex items-center gap-1.5 shrink-0"
            aria-label="Accent color swatches"
          >
            {CANONICAL_RESUME_SWATCHES.slice(0, 6).map((hex) => {
              const selected =
                resume.accentColor.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Set hero preview accent color ${hex}`}
                  aria-pressed={selected}
                  onClick={() => setAccentOverride(hex)}
                  className={`w-4 h-4 rounded-full cursor-pointer transition-transform ${
                    selected
                      ? 'scale-115 ring-2 ring-offset-2 ring-[#0F172A] dark:ring-[#F1F5F9] dark:ring-offset-[#121A2E]'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Contrasting Dark Atelier Drafting Desk Stage */}
      <div className="atelier-drafting-grid px-4 sm:px-6 pt-5 pb-0 overflow-hidden">
        <ScaledResumeSheet
          data={resume}
          maxScale={0.65}
          maxVisibleHeightPx={445}
          fadeBottom
          className="drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
        />
      </div>

      {/* Specimen Caption & Direct Builder Handoff */}
      <div className="px-4 py-3 border-t border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
          {preset.roleLabel}
        </span>

        <Link
          to={`/builder?template=${resume.selectedTemplate}&example=${preset.exampleId}`}
          data-testid="hero-preview-edit-link"
          className="inline-flex items-center gap-1 font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline whitespace-nowrap"
        >
          <span>Edit this template</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
