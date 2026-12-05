import React from 'react';
import { BRAND } from '../config/brand';
import { SiteLayout } from '../components/site/SiteLayout';

export default function TermsPage() {
  return (
    <SiteLayout
      title="Terms of Use"
      description={`Simple, transparent terms of use for ${BRAND.name}.`}
    >
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <header className="space-y-3 pb-8 border-b border-[#E5E7EB] dark:border-[#243049]">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Terms of Use
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Terms of Use
          </h1>
          <p className="text-base text-[#475569] dark:text-[#CBD5E1]">
            {BRAND.shortPromise}
          </p>
        </header>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-b border-[#E5E7EB] dark:border-[#243049]">
          <section className="pb-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-bold text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
                01
              </span>
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Content Ownership
              </h2>
            </div>
            <p className="md:col-span-8 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              You retain 100% ownership and copyright over all text, portraits, and
              exported PDF resumes you create with {BRAND.name}. We claim no license
              or rights over your documents.
            </p>
          </section>

          <section className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-bold text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
                02
              </span>
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Free Usage &amp; Backups
              </h2>
            </div>
            <p className="md:col-span-8 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {BRAND.name} is provided free of charge as-is. Because all drafts live
              locally in your browser rather than on a remote database, clearing browser
              site data can erase unsaved drafts—download your PDF or save a local `.json`
              backup regularly.
            </p>
          </section>

          <section className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-bold text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
                03
              </span>
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Support
              </h2>
            </div>
            <p className="md:col-span-8 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              For questions regarding these terms, write to{' '}
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
              >
                {BRAND.supportEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </SiteLayout>
  );
}
