import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpDown,
  FileUp,
  Lock,
  Printer,
} from 'lucide-react';
import { BRAND } from '../../../config/brand';
import { Link } from '../../../lib/router';

const INITIAL_SECTIONS = [
  { id: 'experience', label: 'Work Experience' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Key Projects' },
];

export const BentoFeaturesSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [sectionDemoOrder, setSectionDemoOrder] = useState(INITIAL_SECTIONS);

  const rotateSectionOrder = () => {
    setSectionDemoOrder((prev) => [prev[1], prev[2], prev[0]]);
  };

  const cardMotion = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.35, delay, ease: 'easeOut' as const },
        };

  return (
    <section
      aria-labelledby="bento-features-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10"
    >
      <div className="max-w-2xl space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
          Built For Precision
        </p>
        <h2
          id="bento-features-heading"
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
        >
          Everything you need to ship a cleaner resume, fast.
        </h2>
        <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
          No paid locks, no cloud uploads, and no broken layouts. Every tool runs
          transparently on standard browser technology.
        </p>
      </div>

      {/* Asymmetric Bento Grid — used exclusively in Features */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
        {/* Card 1: Marquee A4 Studio + Section Ordering (col-span-4) */}
        <motion.div
          {...cardMotion(0)}
          className="md:col-span-4 rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-3 max-w-xl">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] dark:bg-[#1D2848] flex items-center justify-center text-[#3B5BDB] dark:text-[#748FFC]">
              <ArrowUpDown className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Live A4 Preview &amp; Reorderable Sections Across All 10 Templates
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Edit content side-by-side against an accurate A4 sheet with real page-boundary
              guides. Put Experience, Education, or Projects first without retyping a word.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#0E1526] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {sectionDemoOrder.map((item, idx) => (
                <div
                  key={item.id}
                  className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  0{idx + 1}. {item.label}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={rotateSectionOrder}
              data-testid="bento-reorder-demo"
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Cycle order
            </button>
          </div>
        </motion.div>

        {/* Card 2: Privacy First Local Storage (col-span-2) */}
        <motion.div
          {...cardMotion(0.05)}
          className="md:col-span-2 rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] dark:bg-[#12332D] flex items-center justify-center text-[#12B886] dark:text-[#38D9A9]">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Private by Architecture
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {BRAND.storageNotice} Store up to 3 tailored drafts locally, or export and
              restore a portable `.json` backup anytime.
            </p>
          </div>

          <Link
            to="/privacy"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
          >
            <span>Inspect privacy model</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>

        {/* Card 3: Vector PDF Export & Live Links (col-span-2) */}
        <motion.div
          {...cardMotion(0.08)}
          className="md:col-span-2 rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-6 sm:p-7 flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] dark:bg-[#1D2848] flex items-center justify-center text-[#3B5BDB] dark:text-[#748FFC]">
              <Printer className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Searchable PDF With Live Links
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Multi-page exports keep sidebars continuous, embed selectable ATS text, and
              preserve clickable email, LinkedIn, and portfolio links.
            </p>
          </div>

          <p className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
            A4 210 × 297 mm · Zero watermarks
          </p>
        </motion.div>

        {/* Card 4: Marquee Smart PDF/DOCX/OCR Import (col-span-4) */}
        <motion.div
          {...cardMotion(0.12)}
          className="md:col-span-4 rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-3 max-w-xl">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] dark:bg-[#1D2848] flex items-center justify-center text-[#3B5BDB] dark:text-[#748FFC]">
              <FileUp className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Smart Client-Side PDF, Word (.docx) &amp; Scanned OCR Import
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Reconstruct lines using bounding coordinates, detect sections and dates across
              mixed formats, and inspect extracted fields inside an interactive review screen
              before overwriting your draft.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E5E7EB] dark:border-[#243049]">
            <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
              Supported formats: PDF · Word (.docx) · Scanned OCR · Markdown · TXT
            </span>

            <Link
              to="/builder"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline whitespace-nowrap"
            >
              <span>Import your existing resume</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
