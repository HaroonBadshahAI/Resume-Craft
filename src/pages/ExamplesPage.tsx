import React from 'react';
import { ArrowRight } from 'lucide-react';
import { calculateATSScore } from '../lib/resume/ats-score';
import { READY_TO_USE_STARTER_RESUMES } from '../lib/resume/sample-data';
import { Link } from '../lib/router';
import { ScaledResumeSheet } from '../components/resume/ScaledResumeSheet';
import { SiteLayout } from '../components/site/SiteLayout';

export default function ExamplesPage() {
  return (
    <SiteLayout
      title="Resume Examples"
      description="Explore complete, ATS-ready resume examples across marketing, software engineering, finance, product design, and operations."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E7EB] dark:border-[#243049]">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              Starter Profiles
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              Resume Examples by Role
            </h1>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Inspect realistic, ATS-scored starter resumes across five career paths and
              open any profile directly inside the Builder.
            </p>
          </div>

          <p className="font-mono text-xs text-[#475569] dark:text-[#CBD5E1] shrink-0 tabular-nums">
            {READY_TO_USE_STARTER_RESUMES.length} Complete Profiles
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {READY_TO_USE_STARTER_RESUMES.map((preset) => {
            const atsReport = calculateATSScore(preset.data);

            return (
              <article
                key={preset.id}
                data-testid={`example-card-${preset.id}`}
                className="group flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="relative rounded-xl border border-[#E5E7EB] dark:border-[#243049] group-hover:border-[#3B5BDB] dark:group-hover:border-[#748FFC] atelier-drafting-grid px-4 pt-5 pb-0 overflow-hidden transition-colors">
                    <Link
                      to={`/examples/${preset.id}`}
                      aria-label={`Preview ${preset.roleTitle} example`}
                      className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
                    />
                    <ScaledResumeSheet
                      data={preset.data}
                      maxScale={0.42}
                      maxVisibleHeightPx={270}
                      fadeBottom
                      className="drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:-translate-y-0.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#748FFC]">
                        {preset.categoryLabel}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#0F766E] dark:text-[#38D9A9] tabular-nums">
                        ATS {atsReport.totalScore}/100
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      <Link
                        to={`/examples/${preset.id}`}
                        className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                      >
                        {preset.roleTitle}
                      </Link>
                    </h2>

                    <p className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                      {preset.data.personal.fullName} · {preset.recommendedTemplateName}
                    </p>

                    <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                      {preset.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-3 border-t border-[#E5E7EB] dark:border-[#243049]">
                  <Link
                    to={`/builder?example=${preset.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
                  >
                    <span>Use Example</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to={`/examples/${preset.id}`}
                    className="inline-flex items-center justify-center h-10 px-3.5 text-xs font-semibold rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors whitespace-nowrap"
                  >
                    Preview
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
