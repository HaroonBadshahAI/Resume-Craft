import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { BRAND } from '../config/brand';
import { Link } from '../lib/router';
import { READY_TO_USE_STARTER_RESUMES } from '../lib/resume/sample-data';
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
      {/* 1. Hero Section with Interactive Live A4 Preview */}
      <section className="relative overflow-hidden border-b border-[#E5E7EB] dark:border-[#243049]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-28 h-[420px] bg-[radial-gradient(ellipse_at_top_left,rgba(59,91,219,0.10),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(18,184,134,0.06),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(116,143,252,0.14),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(56,217,169,0.07),transparent_55%)]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
                {BRAND.shortPromise}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.06] text-[#0F172A] dark:text-[#F1F5F9]">
                Build a recruiter-ready resume without handing over your data.
              </h1>

              <p className="text-base sm:text-lg text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-xl">
                Write from a blank slate or import an existing PDF or Word file in seconds.
                Compare 10 clean layouts, check ATS gaps locally, and download a searchable
                A4 PDF with zero paywalls.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/builder"
                  data-testid="hero-open-builder"
                  className="inline-flex items-center gap-2 h-12 px-6 text-sm font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
                >
                  <span>Open Resume Builder</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/templates"
                  data-testid="hero-browse-templates"
                  className="inline-flex items-center gap-2 h-12 px-6 text-sm font-semibold rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-slate-300 dark:hover:border-slate-500 transition-colors whitespace-nowrap"
                >
                  <span>Browse 10 Templates</span>
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569] dark:text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#12B886] dark:text-[#38D9A9]" />
                  <span>No account or sign-up wall</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#12B886] dark:text-[#38D9A9]" />
                  <span>Searchable vector PDF output</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#12B886] dark:text-[#38D9A9]" />
                  <span>Browser-only storage</span>
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: 'easeOut' }}
              className="lg:col-span-6 min-w-0"
            >
              <HeroLivePreview />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Honest Product Proof Bar */}
      <section
        aria-label="Product facts"
        className="border-b border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#0E1526]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {TRUST_PROOF_STATS.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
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

      {/* 4. Interactive 10-Template Showcase */}
      <TemplateShowcaseSection />

      {/* 5. How It Works & Live ATS Readiness Spotlight */}
      <AtsSpotlightSection />

      {/* 6. Ready-to-Use Industry Examples */}
      <section
        aria-labelledby="examples-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              Starter Profiles
            </p>
            <h2
              id="examples-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
            >
              Start from a realistic role example
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
              Load a complete, ATS-scored profile into the Builder and replace the details
              with your own history.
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredExamples.map((preset) => (
            <article
              key={preset.id}
              data-testid={`landing-example-${preset.id}`}
              className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-6 flex flex-col justify-between gap-5 hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors"
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC]">
                  {preset.categoryLabel} · {preset.recommendedTemplateName}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  {preset.roleTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                  {preset.description}
                </p>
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
                  <span>Use example</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. FAQ Accordion */}
      <FaqSection />

      {/* 8. Final Conversion CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              {BRAND.shortPromise}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              Ready to write or import your resume in minutes?
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Open the studio right now, save locally in your browser, and download a
              clean, searchable PDF as many times as you need.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/builder"
              data-testid="closing-open-builder"
              className="inline-flex items-center gap-2 h-12 px-6 text-sm font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap"
            >
              <span>Open Resume Builder</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/guides"
              className="inline-flex items-center justify-center h-12 px-5 text-sm font-semibold rounded-xl border border-[#E5E7EB] dark:border-[#243049] text-[#0F172A] dark:text-[#F1F5F9] hover:border-slate-300 dark:hover:border-slate-500 transition-colors whitespace-nowrap"
            >
              Read Resume Guides
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
