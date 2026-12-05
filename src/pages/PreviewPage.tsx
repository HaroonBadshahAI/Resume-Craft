import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '../config/brand';
import { calculateATSScore } from '../lib/resume/ats-score';
import { useResumeStore } from '../lib/resume/store';
import { TEMPLATE_DEFINITIONS } from '../lib/resume/types';
import { Link } from '../lib/router';
import { ScaledResumeSheet } from '../components/resume/ScaledResumeSheet';
import { SiteLayout } from '../components/site/SiteLayout';

export default function PreviewPage() {
  const resume = useResumeStore((s) => s.resume);
  const hydrate = useResumeStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const activeTemplateName =
    TEMPLATE_DEFINITIONS.find((t) => t.id === resume.selectedTemplate)?.name ||
    resume.selectedTemplate;
  const atsReport = calculateATSScore(resume);

  return (
    <SiteLayout
      title="Live Resume Preview"
      description="Inspect your current browser-saved resume in clean, unclipped A4 format."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5E7EB] dark:border-[#243049]">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
              {activeTemplateName} · ATS {atsReport.totalScore}/100
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              Live Resume Preview
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
              {BRAND.storageNotice}
            </p>
          </div>

          <Link
            to="/builder"
            data-testid="preview-edit-in-builder"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 text-xs sm:text-sm font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Edit &amp; Export in Builder</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </header>

        <div className="rounded-xl border border-[#E5E7EB] dark:border-[#243049] atelier-drafting-grid p-4 sm:p-10">
          <ScaledResumeSheet
            data={resume}
            maxScale={0.96}
            showPageGuides
            className="drop-shadow-[0_22px_50px_rgba(0,0,0,0.5)]"
          />
        </div>
      </div>
    </SiteLayout>
  );
}
