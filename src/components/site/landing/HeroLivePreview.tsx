import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CANONICAL_RESUME_SWATCHES } from '../../../config/brand';
import { Link } from '../../../lib/router';
import { A4_HEIGHT_PX, A4_WIDTH_PX } from '../../../lib/resume/pdf-export';
import { TEMPLATE_DEFINITIONS } from '../../../lib/resume/types';
import { ResumeDocument } from '../../resume/ResumeDocument';
import {
  HERO_PREVIEW_PRESETS,
  buildHeroPreviewResume,
} from './landing-data';

export const HeroLivePreview: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    HERO_PREVIEW_PRESETS[0].id
  );
  const [accentOverride, setAccentOverride] = useState<string | undefined>(
    undefined
  );
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState<number>(480);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const updateWidth = () => {
      const next = el.clientWidth;
      if (next > 0) {
        setStageWidth(next);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { preset, resume } = useMemo(
    () => buildHeroPreviewResume(selectedPresetId, undefined, accentOverride),
    [selectedPresetId, accentOverride]
  );

  const activeTemplateName =
    TEMPLATE_DEFINITIONS.find((t) => t.id === resume.selectedTemplate)?.name ||
    resume.selectedTemplate;

  const scale = Math.min(0.68, Math.max(0.32, (stageWidth - 24) / A4_WIDTH_PX));
  const scaledWidth = Math.round(A4_WIDTH_PX * scale);
  const previewHeight = Math.min(455, Math.round(A4_HEIGHT_PX * scale * 0.75));

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    setAccentOverride(undefined);
  };

  return (
    <div
      data-testid="hero-live-preview"
      className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] overflow-hidden"
    >
      {/* Interactive Toolbar */}
      <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-[#E5E7EB] dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#0E1526] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="Preview role preset"
          className="flex items-center gap-1 overflow-x-auto studio-scroll"
        >
          {HERO_PREVIEW_PRESETS.slice(0, 4).map((item) => {
            const active = item.id === preset.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`hero-preset-${item.id}`}
                onClick={() => handleSelectPreset(item.id)}
                className={`min-h-[34px] px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#3B5BDB] text-white dark:bg-[#748FFC] dark:text-[#0B1020]'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E5E7EB]/60 dark:hover:bg-[#18223A]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2" aria-label="Accent color swatches">
          <span className="sm:hidden text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
            Accent
          </span>
          <div className="flex items-center gap-2 sm:gap-1.5">
            {CANONICAL_RESUME_SWATCHES.slice(0, 6).map((hex) => {
              const selected = resume.accentColor.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Set hero preview accent color ${hex}`}
                  aria-pressed={selected}
                  onClick={() => setAccentOverride(hex)}
                  className={`w-4.5 h-4.5 rounded-full cursor-pointer transition-transform ${
                    selected
                      ? 'scale-115 ring-2 ring-offset-2 ring-[#0F172A] dark:ring-[#F1F5F9] dark:ring-offset-[#0E1526]'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Scaled A4 Sheet */}
      <div
        ref={stageRef}
        className="relative px-3 pt-4 pb-0 studio-dot-grid flex justify-center overflow-hidden"
      >
        <div
          className="relative bg-white rounded-t-lg border border-b-0 border-slate-200/90 shadow-md overflow-hidden"
          style={{
            width: `${scaledWidth}px`,
            height: `${previewHeight}px`,
          }}
        >
          <div
            className="origin-top-left pointer-events-none select-none bg-white"
            style={{
              width: `${A4_WIDTH_PX}px`,
              transform: `scale(${scale})`,
            }}
          >
            <ResumeDocument data={resume} showPageGuides={false} />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white via-white/85 to-transparent"
          />
        </div>
      </div>

      {/* Preview Metadata & Direct Builder Handoff */}
      <div className="px-4 py-3 border-t border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#475569] dark:text-[#CBD5E1]">
          {preset.roleLabel} · {activeTemplateName}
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
