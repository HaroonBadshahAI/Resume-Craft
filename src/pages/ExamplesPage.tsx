import React from 'react';
import { ArrowRight } from 'lucide-react';
import { READY_TO_USE_STARTER_RESUMES } from '../lib/resume/sample-data';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';

export default function ExamplesPage() {
  return (
    <SiteLayout
      title="Resume Examples"
      description="Explore complete, ATS-ready resume examples across marketing, software engineering, finance, product design, and operations."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Starter Profiles
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Resume Examples by Role
          </h1>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            Inspect full role-tailored sample resumes and open any example directly
            in the Builder to customize with your own experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {READY_TO_USE_STARTER_RESUMES.map((preset) => (
            <article
              key={preset.id}
              data-testid={`example-card-${preset.id}`}
              className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC]">
                  {preset.categoryLabel}
                </div>
                <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  {preset.roleTitle}
                </h2>
                <p className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                  {preset.data.personal.fullName} · {preset.data.personal.location}
                </p>
                <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                  {preset.description}
                </p>
                <p className="text-xs text-[#475569] dark:text-[#CBD5E1]/80 pt-1">
                  Recommended layout: {preset.recommendedTemplateName}
                </p>
              </div>

              <div className="flex items-center gap-2.5 pt-3 border-t border-[#E5E7EB] dark:border-[#243049]">
                <Link
                  to={`/builder?example=${preset.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
                >
                  <span>Use Example</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/examples/${preset.id}`}
                  className="inline-flex items-center justify-center h-10 px-3.5 text-xs font-semibold rounded-xl border border-[#E5E7EB] dark:border-[#243049] text-[#0F172A] dark:text-[#F1F5F9] hover:border-slate-300 dark:hover:border-slate-500 transition-colors whitespace-nowrap"
                >
                  Preview
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
