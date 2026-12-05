import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BRAND } from '../config/brand';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';

const PRINCIPLES = [
  {
    number: '01',
    title: 'Zero accounts or paywalled exports',
    description:
      'All 24 layouts, multi-page vector PDF downloads, PDF/DOCX import, and rule-based ATS diagnostics unlock immediately with no sign-up walls or watermarks.',
  },
  {
    number: '02',
    title: 'Strict browser-only storage',
    description: BRAND.storageNotice,
  },
  {
    number: '03',
    title: 'Deterministic parsing & scoring',
    description:
      'Document import, reading-order geometry reconstruction, date normalization, and ATS checks run transparently inside your browser without uploading personal files to remote servers.',
  },
];

export default function AboutPage() {
  return (
    <SiteLayout
      title={`About ${BRAND.name}`}
      description={`Why ${BRAND.name} is 100% free, account-free, and built to run completely inside your browser.`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <header className="max-w-3xl space-y-4 pb-8 border-b border-[#E5E7EB] dark:border-[#243049]">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            About {BRAND.name}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            A resume studio without paywalls or data collection.
          </h1>
          <p className="text-base sm:text-lg text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            Too many online resume tools let you edit for twenty minutes before locking
            export behind a subscription or watermark. {BRAND.name} takes the opposite
            stance: {BRAND.shortPromise}
          </p>
        </header>

        <section aria-labelledby="principles-heading" className="space-y-6">
          <h2
            id="principles-heading"
            className="font-mono text-xs font-semibold uppercase tracking-widest text-[#475569] dark:text-[#CBD5E1]"
          >
            Architectural Commitments
          </h2>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-y border-[#E5E7EB] dark:border-[#243049]">
            {PRINCIPLES.map((item) => (
              <div
                key={item.number}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-4 flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
                    {item.number}
                  </span>
                  <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                  <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {item.title}
                  </h3>
                </div>
                <p className="md:col-span-8 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/builder"
            className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors"
          >
            <span>Open Resume Builder</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/privacy"
            className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors"
          >
            <span>Read Privacy Policy</span>
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
