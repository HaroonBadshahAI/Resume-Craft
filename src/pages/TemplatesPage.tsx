import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CANONICAL_RESUME_SWATCHES } from '../config/brand';
import { Link } from '../lib/router';
import { SAMPLE_RESUME_DATA } from '../lib/resume/sample-data';
import { TEMPLATE_DEFINITIONS } from '../lib/resume/types';
import { ScaledResumeSheet } from '../components/resume/ScaledResumeSheet';
import { SiteLayout } from '../components/site/SiteLayout';
import {
  TemplateBrowserBar,
  TemplateBrowserFilter,
} from '../components/site/TemplateBrowserBar';

export default function TemplatesPage() {
  const [filter, setFilter] = useState<TemplateBrowserFilter>('all');
  const [previewColor, setPreviewColor] = useState<string>(
    CANONICAL_RESUME_SWATCHES[1]
  );

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? TEMPLATE_DEFINITIONS
        : TEMPLATE_DEFINITIONS.filter((tpl) => tpl.category === filter),
    [filter]
  );

  return (
    <SiteLayout
      title="Resume Templates"
      description="Browse all 10 free, ATS-ready resume templates across Professional, Modern, and Creative layouts."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              10 Editorial &amp; ATS Layouts
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              Resume Templates
            </h1>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Every template outputs crisp A4 typography with selectable ATS text and
              live contact links. Switch layouts or accent inks anytime in the Builder
              without losing saved content.
            </p>
          </div>

          <p className="font-mono text-xs text-[#475569] dark:text-[#CBD5E1] shrink-0">
            210 × 297 mm · All 100% Free
          </p>
        </header>

        {/* Shared Single-Source Category Tabs + Accent Ink Swatches */}
        <TemplateBrowserBar
          filter={filter}
          onFilterChange={setFilter}
          accentHex={previewColor}
          onAccentChange={setPreviewColor}
          testIdPrefix="templates-page"
        />

        {/* Real Scaled A4 Specimen Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10 pt-2">
          {filtered.map((tpl, idx) => {
            const specimenData = {
              ...SAMPLE_RESUME_DATA,
              selectedTemplate: tpl.id,
              accentColor: previewColor,
            };

            return (
              <article
                key={tpl.id}
                data-testid={`templates-page-card-${tpl.id}`}
                className="group flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="relative rounded-xl border border-[#E5E7EB] dark:border-[#243049] group-hover:border-[#3B5BDB] dark:group-hover:border-[#748FFC] atelier-drafting-grid px-4 pt-5 pb-0 overflow-hidden transition-colors">
                    <Link
                      to={`/templates/${tpl.id}`}
                      aria-label={`Inspect ${tpl.name} template`}
                      className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
                    />
                    <ScaledResumeSheet
                      data={specimenData}
                      maxScale={0.44}
                      maxVisibleHeightPx={318}
                      fadeBottom
                      className="drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:-translate-y-0.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#748FFC]">
                        {String(idx + 1).padStart(2, '0')} · {tpl.category}
                      </span>
                      <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
                        {tpl.badge}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      <Link
                        to={`/templates/${tpl.id}`}
                        className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                      >
                        {tpl.name}
                      </Link>
                    </h2>

                    <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-3 border-t border-[#E5E7EB] dark:border-[#243049]">
                  <Link
                    to={`/builder?template=${tpl.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
                  >
                    <span>Use Template</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to={`/templates/${tpl.id}`}
                    className="inline-flex items-center justify-center h-10 px-3.5 text-xs font-semibold rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors whitespace-nowrap"
                  >
                    Details
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </SiteLayout>
  );
}
