import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { calculateATSScore } from '../lib/resume/ats-score';
import { READY_TO_USE_STARTER_RESUMES } from '../lib/resume/sample-data';
import { Link } from '../lib/router';
import { ScaledResumeSheet } from '../components/resume/ScaledResumeSheet';
import { SiteLayout } from '../components/site/SiteLayout';
import NotFoundPage from './NotFoundPage';

interface ExampleDetailPageProps {
  slug: string;
}

export default function ExampleDetailPage({ slug }: ExampleDetailPageProps) {
  const preset = READY_TO_USE_STARTER_RESUMES.find((item) => item.id === slug);

  if (!preset) {
    return <NotFoundPage />;
  }

  const atsReport = calculateATSScore(preset.data);

  return (
    <SiteLayout
      title={`${preset.roleTitle} Resume Example`}
      description={preset.description}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div>
          <Link
            to="/examples"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all examples</span>
          </Link>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E5E7EB] dark:border-[#243049]">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
                {preset.categoryLabel} · {preset.recommendedTemplateName}
              </p>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#0F766E] dark:text-[#38D9A9] tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  ATS {atsReport.totalScore}/100 ({atsReport.ratingLabel})
                </span>
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              {preset.roleTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {preset.description}
            </p>
          </div>

          <Link
            to={`/builder?example=${preset.id}`}
            data-testid="use-example-in-builder"
            className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Use This Example in Builder</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] dark:border-[#243049] atelier-drafting-grid p-4 sm:p-10">
          <ScaledResumeSheet
            data={preset.data}
            maxScale={0.94}
            showPageGuides
            className="drop-shadow-[0_22px_50px_rgba(0,0,0,0.5)]"
          />
        </div>
      </div>
    </SiteLayout>
  );
}
