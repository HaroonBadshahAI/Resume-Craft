import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TEMPLATE_DEFINITIONS, TemplateCategory } from '../lib/resume/types';
import { CANONICAL_RESUME_SWATCHES } from '../config/brand';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';
import { TemplateMiniThumbnail } from '../components/resume/TemplateMiniThumbnail';

type FilterTab = 'all' | TemplateCategory;

export default function TemplatesPage() {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [previewColor, setPreviewColor] = useState<string>(CANONICAL_RESUME_SWATCHES[1]);

  const filtered =
    filter === 'all'
      ? TEMPLATE_DEFINITIONS
      : TEMPLATE_DEFINITIONS.filter((tpl) => tpl.category === filter);

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All Templates', count: TEMPLATE_DEFINITIONS.length },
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

  return (
    <SiteLayout
      title="Resume Templates"
      description="Browse all 10 free, ATS-ready resume templates across Professional, Modern, and Creative layouts."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            10 Free Layouts
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Resume Templates
          </h1>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            Every template renders a crisp A4 page with searchable PDF text and
            preserved hyperlinks. Switch templates anytime in the Builder without
            losing your content.
          </p>
        </div>

        {/* Category Tabs & Color Swatch Preview */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB] dark:border-[#243049]">
          <div
            role="tablist"
            aria-label="Template category filter"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3F4F0] dark:bg-[#18223A]"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                      : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
              Preview accent:
            </span>
            <div className="flex items-center gap-1.5">
              {CANONICAL_RESUME_SWATCHES.map((hex) => {
                const selected = previewColor === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Preview accent color ${hex}`}
                    aria-pressed={selected}
                    onClick={() => setPreviewColor(hex)}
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

        {/* Template Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => (
            <article
              key={tpl.id}
              data-testid={`templates-page-card-${tpl.id}`}
              className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <Link to={`/templates/${tpl.id}`} className="block">
                  <TemplateMiniThumbnail id={tpl.id} accentColor={previewColor} />
                </Link>
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      <Link
                        to={`/templates/${tpl.id}`}
                        className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                      >
                        {tpl.name}
                      </Link>
                    </h2>
                    <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1] capitalize">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {tpl.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2 border-t border-[#E5E7EB] dark:border-[#243049]">
                <Link
                  to={`/builder?template=${tpl.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
                >
                  <span>Use Template</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/templates/${tpl.id}`}
                  className="inline-flex items-center justify-center h-10 px-3.5 text-xs font-semibold rounded-xl border border-[#E5E7EB] dark:border-[#243049] text-[#0F172A] dark:text-[#F1F5F9] hover:border-slate-300 dark:hover:border-slate-500 transition-colors whitespace-nowrap"
                >
                  Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
