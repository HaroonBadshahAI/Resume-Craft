import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CANONICAL_RESUME_SWATCHES } from '../../../config/brand';
import { Link } from '../../../lib/router';
import { SAMPLE_RESUME_DATA } from '../../../lib/resume/sample-data';
import { TEMPLATE_DEFINITIONS } from '../../../lib/resume/types';
import { ScaledResumeSheet } from '../../resume/ScaledResumeSheet';
import { TemplateBrowserBar, TemplateBrowserFilter } from '../TemplateBrowserBar';

export const TemplateShowcaseSection: React.FC = () => {
  const [filter, setFilter] = useState<TemplateBrowserFilter>('all');
  const [accentHex, setAccentHex] = useState<string>(CANONICAL_RESUME_SWATCHES[1]);

  const visibleTemplates = useMemo(
    () =>
      filter === 'all'
        ? TEMPLATE_DEFINITIONS
        : TEMPLATE_DEFINITIONS.filter((tpl) => tpl.category === filter),
    [filter]
  );

  return (
    <section
      aria-labelledby="templates-showcase-heading"
      className="border-y border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#0E1526]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              {TEMPLATE_DEFINITIONS.length} Editorial &amp; ATS Layouts
            </p>
            <h2
              id="templates-showcase-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
            >
              Real typographic specimens—all 100% unlocked
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1]">
              Preview live accent inks across all {TEMPLATE_DEFINITIONS.length} layouts
              below, or switch templates anytime inside the Builder without losing saved
              text or photo settings.
            </p>
          </div>

          <Link
            to="/templates"
            className="text-sm font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>Compare full-page views</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Shared Single-Source Category Tabs + Accent Ink Swatches */}
        <TemplateBrowserBar
          filter={filter}
          onFilterChange={setFilter}
          accentHex={accentHex}
          onAccentChange={setAccentHex}
          testIdPrefix="landing-tpl"
        />

        {/* Real Scaled A4 Specimens Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 pt-2 items-stretch">
          {visibleTemplates.map((tpl, index) => {
            const specimenData = {
              ...SAMPLE_RESUME_DATA,
              selectedTemplate: tpl.id,
              accentColor: accentHex,
            };

            return (
              <article
                key={tpl.id}
                data-testid={`landing-template-card-${tpl.id}`}
                className="group h-full flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-3">
                  <div className="relative h-[268px] rounded-xl border border-[#E5E7EB] dark:border-[#243049] group-hover:border-[#3B5BDB] dark:group-hover:border-[#748FFC] atelier-drafting-grid px-3.5 pt-4 pb-0 overflow-hidden transition-colors flex items-start justify-center">
                    <Link
                      to={`/templates/${tpl.id}`}
                      aria-label={`Inspect ${tpl.name} template`}
                      className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
                    />
                    <ScaledResumeSheet
                      data={specimenData}
                      maxScale={0.34}
                      maxVisibleHeightPx={252}
                      fadeBottom={tpl.id !== 'noir'}
                      className="drop-shadow-[0_10px_22px_rgba(0,0,0,0.4)] transition-transform duration-200 group-hover:-translate-y-0.5"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#748FFC] truncate">
                        {String(index + 1).padStart(2, '0')} · {tpl.category}
                      </span>
                      <span className="text-[#475569] dark:text-[#CBD5E1] truncate">
                        {tpl.badge}
                      </span>
                    </div>

                    <h3 className="font-display text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                      <Link
                        to={`/templates/${tpl.id}`}
                        className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                      >
                        {tpl.name}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-snug line-clamp-2 min-h-[2.1rem]">
                      {tpl.tagline}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2.5 border-t border-[#E5E7EB] dark:border-[#243049]">
                  <Link
                    to={`/builder?template=${tpl.id}`}
                    className="flex-1 inline-flex items-center justify-center h-9 px-2.5 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
                  >
                    Use
                  </Link>
                  <Link
                    to={`/templates/${tpl.id}`}
                    className="inline-flex items-center justify-center h-9 px-3 text-xs font-semibold rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors whitespace-nowrap"
                  >
                    Inspect
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
