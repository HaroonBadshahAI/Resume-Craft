import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BRAND } from '../config/brand';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';

export default function AboutPage() {
  return (
    <SiteLayout
      title={`About ${BRAND.name}`}
      description={`Why ${BRAND.name} is 100% free, account-free, and built to run completely inside your browser.`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            About {BRAND.name}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            A resume builder without paywalls or data collection.
          </h1>
          <p className="text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            Most online resume builders let you type for twenty minutes, then lock
            your PDF behind a subscription or watermark. {BRAND.name} takes the
            opposite approach: {BRAND.shortPromise}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Core principles
          </h2>
          <ul className="space-y-3 text-sm text-[#475569] dark:text-[#CBD5E1]">
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#0F172A] dark:text-[#F1F5F9]">Zero accounts or subscriptions:</strong>{' '}
                All 10 templates, smart PDF/Word import, and vector PDF exports are
                unlocked immediately with no sign-up walls.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#0F172A] dark:text-[#F1F5F9]">Browser-only privacy:</strong>{' '}
                {BRAND.storageNotice}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#0F172A] dark:text-[#F1F5F9]">Deterministic local parsing &amp; ATS checks:</strong>{' '}
                Document import, date normalization, and ATS scoring run locally
                using geometry-aware parsers rather than uploading personal files
                to external servers.
              </span>
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/builder"
            className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors"
          >
            <span>Open Resume Builder</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/privacy"
            className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold rounded-xl border border-[#E5E7EB] dark:border-[#243049] text-[#0F172A] dark:text-[#F1F5F9] hover:border-slate-300 dark:hover:border-slate-500 transition-colors"
          >
            <span>Read Privacy Policy</span>
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
