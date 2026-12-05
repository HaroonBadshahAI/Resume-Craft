import React from 'react';
import { BRAND } from '../config/brand';
import { SiteLayout } from '../components/site/SiteLayout';

const PRIVACY_SECTIONS = [
  {
    number: '01',
    title: 'Local-Only Storage',
    body: `${BRAND.name} does not operate user accounts, login databases, or cloud storage. Everything you type, upload, or customize—including your contact details, work history, portrait photo, and template preferences—is saved solely inside your browser local storage on your device.`,
  },
  {
    number: '02',
    title: 'Document Import & OCR Processing',
    body: 'When you import a PDF, Word (.docx), Markdown, or text file, parsing and local OCR run directly inside your browser using client-side libraries. Files are never sent to external servers or third-party AI APIs.',
  },
  {
    number: '03',
    title: 'Zero Advertising Cookies',
    body: `${BRAND.name} sets zero tracking cookies and runs zero third-party ad scripts. Only essential browser storage keys are used to persist your active resume drafts and Light/Dark/System appearance preference.`,
  },
];

export default function PrivacyPage() {
  return (
    <SiteLayout
      title="Privacy Policy"
      description={`${BRAND.name} processes and stores your resume strictly inside your browser with zero server uploads or tracking cookies.`}
    >
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <header className="space-y-3 pb-8 border-b border-[#E5E7EB] dark:border-[#243049]">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Privacy Policy
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Your resume never leaves your device.
          </h1>
          <p className="text-base text-[#475569] dark:text-[#CBD5E1]">
            {BRAND.storageNotice}
          </p>
        </header>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-b border-[#E5E7EB] dark:border-[#243049]">
          {PRIVACY_SECTIONS.map((sec) => (
            <section
              key={sec.number}
              className="py-7 first:pt-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
            >
              <div className="md:col-span-4 flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-bold text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
                  {sec.number}
                </span>
                <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  {sec.title}
                </h2>
              </div>
              <p className="md:col-span-8 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}

          <section className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-bold text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
                04
              </span>
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Questions
              </h2>
            </div>
            <p className="md:col-span-8 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              For privacy inquiries, email{' '}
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
