import React from 'react';
import { BRAND } from '../config/brand';
import { SiteLayout } from '../components/site/SiteLayout';

export default function PrivacyPage() {
  return (
    <SiteLayout
      title="Privacy Policy"
      description={`${BRAND.name} processes and stores your resume strictly inside your browser with zero server uploads or tracking cookies.`}
    >
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <header className="space-y-3 pb-6 border-b border-[#E5E7EB] dark:border-[#243049]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Privacy Policy
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Your resume never leaves your device.
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
            {BRAND.storageNotice}
          </p>
        </header>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            1. Local-Only Storage
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {BRAND.name} does not operate user accounts, login databases, or cloud
            storage. Everything you type, upload, or customize—including your
            contact details, work history, portrait photo, and template
            preferences—is saved solely in your browser&apos;s local storage on
            your device.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            2. Document Import &amp; OCR Processing
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            When you import a PDF, Word (.docx), Markdown, or text file, parsing
            and local OCR run directly inside your browser using client-side
            libraries. Files are never sent to external servers or third-party AI
            APIs.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            3. Cookies &amp; Analytics
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {BRAND.name} uses zero advertising trackers and zero tracking cookies.
            Only essential browser storage keys are used to remember your active
            resume draft and your Light/Dark/System theme preference.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            4. Contact
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            Questions about privacy? Email{' '}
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
