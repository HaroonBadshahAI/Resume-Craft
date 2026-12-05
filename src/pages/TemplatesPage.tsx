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
import { SectionHeader, buttonVariants } from '../components/ui';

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
      description={`Browse all ${TEMPLATE_DEFINITIONS.length} free, ATS-ready resume templates across Professional, Modern, and Creative layouts.`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <SectionHeader
          as="h1"
          eyebrow={`${TEMPLATE_DEFINITIONS.length} Editorial & ATS Layouts`}
          title="Resume Templates"
          description="Every template outputs crisp A4 typography with selectable ATS text and live contact links. Switch layouts or accent inks anytime in the Builder without losing saved content."
          meta="210 × 297 mm · All 100% Free"
        />

        {/* Shared Single-Source Category Tabs + Accent Ink Swatches */}
        <TemplateBrowserBar
          filter={filter}
          onFilterChange={setFilter}
          accentHex={previewColor}
          onAccentChange={setPreviewColor}
          testIdPrefix="templates-page"
        />

        {/* Real Scaled A4 Specimen Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-9 pt-2 items-stretch">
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
                className="group h-full flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <div className="relative h-[282px] rounded-xl border border-[#E5E7EB] dark:border-[#243049] group-hover:border-[#3B5BDB] dark:group-hover:border-[#748FFC] atelier-drafting-grid px-3.5 pt-4 pb-0 overflow-hidden transition-colors flex items-start justify-center">
                    <Link
                      to={`/templates/${tpl.id}`}
                      aria-label={`Inspect ${tpl.name} template`}
                      className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
                    />
                    <ScaledResumeSheet
                      data={specimenData}
                      maxScale={0.34}
                      maxVisibleHeightPx={266}
                      fadeBottom={tpl.id !== 'noir'}
                      className="drop-shadow-[0_12px_24px_rgba(0,0,0,0.42)] transition-transform duration-200 group-hover:-translate-y-0.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#748FFC] truncate">
                        {String(idx + 1).padStart(2, '0')} · {tpl.category}
                      </span>
                      <span className="font-medium text-[#475569] dark:text-[#CBD5E1] truncate">
                        {tpl.badge}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                      <Link
                        to={`/templates/${tpl.id}`}
                        className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                      >
                        {tpl.name}
                      </Link>
                    </h2>

                    <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed line-clamp-2 min-h-[2.4rem]">
                      {tpl.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#E5E7EB] dark:border-[#243049]">
                  <Link
                    to={`/builder?template=${tpl.id}`}
                    className={buttonVariants({ variant: 'primary', size: 'md', className: 'flex-1 text-xs' })}
                  >
                    <span>Use Template</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to={`/templates/${tpl.id}`}
                    className={buttonVariants({ variant: 'outline', size: 'md', className: 'px-3 text-xs' })}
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
