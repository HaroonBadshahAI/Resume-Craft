import React from 'react';
import { Mail, MessageSquare } from 'lucide-react';
import { BRAND } from '../config/brand';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';

export default function ContactPage() {
  return (
    <SiteLayout
      title="Contact"
      description={`Get in touch with ${BRAND.name} for feedback, template ideas, or bug reports.`}
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Contact
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Questions or feedback?
          </h1>
          <p className="text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {BRAND.name} runs purely in your browser with no user accounts or support
            ticketing database. If you spot a parsing quirk or want to suggest a
            template improvement, reach out directly by email.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] p-6 sm:p-8 space-y-4">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#3B5BDB] dark:text-[#748FFC] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Direct Email
              </h2>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
                Send bug reports, feature requests, or general feedback to{' '}
                <a
                  href={`mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(
                    `${BRAND.name} Feedback`
                  )}`}
                  className="font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
                >
                  {BRAND.supportEmail}
                </a>
                .
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#243049] flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Data &amp; Privacy Inquiries
              </h2>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
                Because all resume data stays in your own browser storage, you are
                always in full control of your information. See our{' '}
                <Link
                  to="/privacy"
                  className="font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
                >
                  Privacy Policy
                </Link>{' '}
                for details.
              </p>
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
