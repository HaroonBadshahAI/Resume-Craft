import React from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { RESUME_GUIDES } from './GuidesPage';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';
import NotFoundPage from './NotFoundPage';

interface GuideDetailPageProps {
  slug: string;
}

export default function GuideDetailPage({ slug }: GuideDetailPageProps) {
  const guide = RESUME_GUIDES.find((item) => item.slug === slug);

  if (!guide) {
    return <NotFoundPage />;
  }

  return (
    <SiteLayout title={guide.title} description={guide.summary}>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div>
          <Link
            to="/guides"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all guides</span>
          </Link>
        </div>

        <header className="space-y-3 pb-6 border-b border-[#E5E7EB] dark:border-[#243049]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            {guide.category} · {guide.readingTime}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            {guide.title}
          </h1>
          <p className="text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {guide.summary}
          </p>
        </header>

        <div className="space-y-8">
          {guide.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed"
                >
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2 pt-1">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm text-[#0F172A] dark:text-[#F1F5F9]"
                    >
                      <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Put this checklist into practice
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
              Open the Builder to run an instant local ATS Readiness check on your resume.
            </p>
          </div>
          <Link
            to="/builder"
            className="inline-flex items-center justify-center gap-2 h-10 px-4 text-xs font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Builder</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </article>
    </SiteLayout>
  );
}
