import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useResumeStore } from '../lib/resume/store';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';
import { ResumeDocument } from '../components/resume/ResumeDocument';

export default function PreviewPage() {
  const resume = useResumeStore((s) => s.resume);
  const hydrate = useResumeStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <SiteLayout
      title="Live Resume Preview"
      description="Inspect your current browser-saved resume in clean, unclipped A4 format."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB] dark:border-[#243049]">
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              Live Resume Preview
            </h1>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
              {BRAND.storageNotice}
            </p>
          </div>

          <Link
            to="/builder"
            data-testid="preview-edit-in-builder"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Edit &amp; Export in Builder</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto pb-4">
          <div className="w-full max-w-[794px] mx-auto rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-white shadow-lg overflow-hidden">
            <ResumeDocument data={resume} showPageGuides />
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
