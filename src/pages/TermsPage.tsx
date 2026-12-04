import React from 'react';
import { BRAND } from '../config/brand';
import { SiteLayout } from '../components/site/SiteLayout';

export default function TermsPage() {
  return (
    <SiteLayout
      title="Terms of Use"
      description={`Simple, transparent terms of use for ${BRAND.name}.`}
    >
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <header className="space-y-3 pb-6 border-b border-[#E5E7EB] dark:border-[#243049]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Terms of Use
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Terms of Use
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
            {BRAND.shortPromise}
          </p>
        </header>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            1. Ownership of Your Resume Content
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            You retain 100% ownership and copyright over all text, portraits, and
            exported PDF resumes you create with {BRAND.name}. We claim no license
            or rights over your documents.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            2. Free Usage &amp; Backups
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {BRAND.name} is provided free of charge as-is. Because all drafts are
            stored locally in your browser rather than on a remote server, clearing
            browser site data can erase unsaved drafts—please download your PDF
            or save a local backup regularly.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            3. Support &amp; Questions
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            For questions regarding these terms, reach out at{' '}
            <a
              href={`mailto:${BRAND.supportEmail}`}
              className="font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
            >
              {BRAND.supportEmail}
            </a>
            .
          </p>
        </section>
      </article>
    </SiteLayout>
  );
}
