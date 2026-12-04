import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { READY_TO_USE_STARTER_RESUMES } from '../lib/resume/sample-data';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';
import { ResumeDocument } from '../components/resume/ResumeDocument';
import NotFoundPage from './NotFoundPage';

interface ExampleDetailPageProps {
  slug: string;
}

export default function ExampleDetailPage({ slug }: ExampleDetailPageProps) {
  const preset = READY_TO_USE_STARTER_RESUMES.find((item) => item.id === slug);

  if (!preset) {
    return <NotFoundPage />;
  }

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

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB] dark:border-[#243049]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              {preset.categoryLabel} · {preset.recommendedTemplateName}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              {preset.roleTitle}
            </h1>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {preset.description}
            </p>
          </div>

          <Link
            to={`/builder?example=${preset.id}`}
            data-testid="use-example-in-builder"
            className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Use This Example in Builder</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="w-full max-w-[794px] mx-auto rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white shadow-lg overflow-hidden">
            <ResumeDocument data={preset.data} showPageGuides={false} />
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
