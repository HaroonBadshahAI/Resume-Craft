import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CANONICAL_RESUME_SWATCHES } from '../../../config/brand';
import { Link } from '../../../lib/router';
import { TEMPLATE_DEFINITIONS, TemplateCategory } from '../../../lib/resume/types';
import { TemplateMiniThumbnail } from '../../resume/TemplateMiniThumbnail';

type ShowcaseFilter = 'all' | TemplateCategory;

export const TemplateShowcaseSection: React.FC = () => {
  const [filter, setFilter] = useState<ShowcaseFilter>('all');
  const [accentHex, setAccentHex] = useState<string>(CANONICAL_RESUME_SWATCHES[1]);

  const visibleTemplates =
    filter === 'all'
      ? TEMPLATE_DEFINITIONS
      : TEMPLATE_DEFINITIONS.filter((tpl) => tpl.category === filter);

  const tabs: { id: ShowcaseFilter; label: string; count: number }[] = [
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
    <section
      aria-labelledby="templates-showcase-heading"
      className="border-y border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#0E1526]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              All 10 Templates Free
            </p>
            <h2
              id="templates-showcase-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
            >
              Recruiter-tested layouts for every career stage
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1]">
              Switch templates or accent colors anytime inside the Builder without losing
              your saved bullets or portrait photo.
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

        {/* Category Filter Tabs & Global Swatch Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
          <div
            role="tablist"
            aria-label="Landing template category filter"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F3F4F0] dark:bg-[#18223A]"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`landing-tpl-tab-${tab.id}`}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#FFFFFF] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                      : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
              Swatch:
            </span>
            <div className="flex items-center gap-1.5">
              {CANONICAL_RESUME_SWATCHES.map((hex) => {
                const selected = accentHex === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Preview template cards with accent ${hex}`}
                    aria-pressed={selected}
                    onClick={() => setAccentHex(hex)}
                    className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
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

        {/* All 10 Templates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {visibleTemplates.map((tpl) => (
            <article
              key={tpl.id}
              data-testid={`landing-template-card-${tpl.id}`}
              className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#121A2E] p-3.5 flex flex-col justify-between gap-3.5 hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors"
            >
              <div className="space-y-3">
                <Link to={`/templates/${tpl.id}`} className="block">
                  <TemplateMiniThumbnail id={tpl.id} accentColor={accentHex} compact />
                </Link>

                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-[#3B5BDB] dark:text-[#748FFC] capitalize">
                    {tpl.category} · {tpl.badge}
                  </p>
                  <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    <Link
                      to={`/templates/${tpl.id}`}
                      className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                    >
                      {tpl.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-snug line-clamp-2">
                    {tpl.tagline}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#243049]">
                <Link
                  to={`/builder?template=${tpl.id}`}
                  className="flex-1 inline-flex items-center justify-center h-9 px-2.5 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
                >
                  Use Template
                </Link>
                <Link
                  to={`/templates/${tpl.id}`}
                  className="inline-flex items-center justify-center h-9 px-2.5 text-xs font-semibold rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#0E1526] text-[#0F172A] dark:text-[#F1F5F9] hover:border-slate-300 dark:hover:border-slate-500 transition-colors whitespace-nowrap"
                >
                  Inspect
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
