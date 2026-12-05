import React from 'react';
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { BRAND } from '../config/brand';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';

export default function ContactPage() {
  return (
    <SiteLayout
      title="Contact"
      description={`Get in touch with ${BRAND.name} for feedback, template ideas, or bug reports.`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <header className="space-y-3 pb-8 border-b border-[#E5E7EB] dark:border-[#243049]">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Contact
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Questions or feedback?
          </h1>
          <p className="text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-2xl">
            {BRAND.name} runs purely inside your browser with zero user accounts or ticket
            databases. If you spot a document import quirk or want to suggest a template
            refinement, write directly by email.
          </p>
        </header>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-b border-[#E5E7EB] dark:border-[#243049]">
          <div className="pb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#3B5BDB] dark:text-[#748FFC] shrink-0" />
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Direct Email
              </h2>
            </div>
            <div className="md:col-span-8 space-y-2 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1]">
              <p>
                Send bug reports, import edge cases, or layout suggestions directly to:
              </p>
              <a
                href={`mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(
                  `${BRAND.name} Feedback`
                )}`}
                className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
              >
                <span>{BRAND.supportEmail}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Data &amp; Privacy
              </h2>
            </div>
            <div className="md:col-span-8 space-y-2 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1]">
              <p>
                Because all resume data stays inside your browser storage, no personal
                files are ever stored on our servers.
              </p>
              <Link
                to="/privacy"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
              >
                <span>Read Privacy Policy</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
