import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, FileUp } from 'lucide-react';
import { BRAND } from '../config/brand';
import { Link } from '../lib/router';
import { READY_TO_USE_STARTER_RESUMES } from '../lib/resume/sample-data';
import { ScaledResumeSheet } from '../components/resume/ScaledResumeSheet';
import { SiteLayout } from '../components/site/SiteLayout';
import { HeroLivePreview } from '../components/site/landing/HeroLivePreview';
import { BentoFeaturesSection } from '../components/site/landing/BentoFeaturesSection';
import { TemplateShowcaseSection } from '../components/site/landing/TemplateShowcaseSection';
import { AtsSpotlightSection } from '../components/site/landing/AtsSpotlightSection';
import { FaqSection } from '../components/site/landing/FaqSection';
import { TRUST_PROOF_STATS } from '../components/site/landing/landing-data';

export default function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const featuredExamples = READY_TO_USE_STARTER_RESUMES.slice(0, 3);

  return (
    <SiteLayout
      title="Free, Private ATS Resume Builder"
      description={BRAND.metaDefaults.description}
    >
      {/* 1. Asymmetric Editorial Hero with Live Specimen Desk */}
      <section className="relative overflow-hidden border-b border-[#E5E7EB] dark:border-[#243049]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
                {BRAND.shortPromise}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.05] text-[#0F172A] dark:text-[#F1F5F9]">
                Build a recruiter-ready resume without handing over your data.
              </h1>

              <p className="text-base sm:text-lg text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-xl">
                Write cleanly in your browser or import an existing PDF or Word file in
                seconds. Switch across 10 layouts, inspect real-time ATS checks, and export
                a searchable A4 PDF with zero paywalls.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/builder"
                  data-testid="hero-open-builder"
                  className="inline-flex items-center gap-2 h-12 px-6 text-sm font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
                >
                  <span>Open Resume Builder</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/templates"
                  data-testid="hero-browse-templates"
                  className="inline-flex items-center gap-2 h-12 px-5 text-sm font-semibold rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors whitespace-nowrap"
                >
                  <span>Browse 10 Templates</span>
                </Link>

                <Link
                  to="/builder?import=1"
                  data-testid="hero-import-link"
                  className="inline-flex items-center gap-1.5 h-12 px-3 text-sm font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline whitespace-nowrap"
                >
                  <FileUp className="w-4 h-4" />
                  <span>Import PDF / DOCX</span>
                </Link>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#243049] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#12B886] dark:text-[#38D9A9]" />
                  <span>Zero sign-up wall</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#12B886] dark:text-[#38D9A9]" />
                  <span>Searchable vector PDF links</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#12B886] dark:text-[#38D9A9]" />
                  <span>Local browser storage</span>
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: 'easeOut' }}
              className="lg:col-span-6 min-w-0"
            >
              <HeroLivePreview />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Architectural Hairline Proof Bar (zero boxed cards) */}
      <section
        aria-label="Product facts"
        className="border-b border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#0E1526]"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB] dark:divide-[#243049]">
          {TRUST_PROOF_STATS.map((stat) => (
            <div key={stat.label} className="px-4 sm:px-6 lg:px-8 py-8 space-y-1.5">
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {stat.label}
              </p>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {stat.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Asymmetric Bento Grid Features */}
      <BentoFeaturesSection />

      {/* 4. Interactive 10-Template Live Specimen Press */}
      <TemplateShowcaseSection />

      {/* 5. Workflow Index & Deterministic ATS Workbench */}
      <AtsSpotlightSection />

      {/* 6. Ready-to-Use Industry Role Starters (Hairline-Divided Specimen Shelf) */}
      <section
        aria-labelledby="examples-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-22 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              Role Starters
            </p>
            <h2
              id="examples-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
            >
              Start from a realistic role example
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
              Load a complete, ATS-scored profile into the Builder and replace the details
              with your own career history.
            </p>
          </div>

          <Link
            to="/examples"
            className="text-sm font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>View all {READY_TO_USE_STARTER_RESUMES.length} examples</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-y border-[#E5E7EB] dark:border-[#243049] divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] dark:divide-[#243049]">
          {featuredExamples.map((preset) => (
            <article
              key={preset.id}
              data-testid={`landing-example-${preset.id}`}
              className="py-7 md:px-6 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="relative rounded-lg border border-[#E5E7EB] dark:border-[#243049] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] atelier-drafting-grid px-4 pt-4 pb-0 overflow-hidden transition-colors">
                  <Link
                    to={`/examples/${preset.id}`}
                    aria-label={`Inspect ${preset.roleTitle} resume example`}
                    className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
                  />
                  <ScaledResumeSheet
                    data={preset.data}
                    maxScale={0.4}
                    maxVisibleHeightPx={210}
                    fadeBottom
                    className="drop-shadow-[0_10px_22px_rgba(0,0,0,0.4)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3B5BDB] dark:text-[#748FFC]">
                    {preset.categoryLabel} · {preset.recommendedTemplateName}
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {preset.roleTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {preset.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E5E7EB] dark:border-[#243049] text-xs">
                <Link
                  to={`/examples/${preset.id}`}
                  className="font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                >
                  Inspect resume
                </Link>
                <Link
                  to={`/builder?example=${preset.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline whitespace-nowrap"
                >
                  <span>Use starter</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Broadsheet FAQ Accordion */}
      <FaqSection />

      {/* 8. High-Contrast Architectural Dark Closing Band */}
      <section className="atelier-drafting-grid border-t border-[#1E293B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#91A7FF]">
              {BRAND.shortPromise}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Open the studio and ship a sharper resume today.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Your drafts live solely inside your browser. Import an old resume, refine
              structure and ATS signals, and export an A4 vector PDF with zero watermarks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/builder"
              data-testid="closing-open-builder"
              className="inline-flex items-center gap-2 h-12 px-6 text-sm font-semibold rounded-lg bg-[#748FFC] hover:bg-[#91A7FF] text-[#0B1020] transition-colors whitespace-nowrap"
            >
              <span>Open Resume Builder</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/guides"
              className="inline-flex items-center justify-center h-12 px-5 text-sm font-semibold rounded-lg border border-slate-600 text-white hover:border-white transition-colors whitespace-nowrap"
            >
              Read Resume Guides
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
