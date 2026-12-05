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
import { TEMPLATE_DEFINITIONS } from '../../../lib/resume/types';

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

  const cellMotion = (_delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: false as const,
          whileHover: { y: -2 },
          transition: { duration: 0.2, ease: 'easeOut' as const },
        };

  return (
    <section
      aria-labelledby="bento-features-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22 space-y-10"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-2.5">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Studio Architecture
          </p>
          <h2
            id="bento-features-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
          >
            Built like a drafting studio, not a paywalled form.
          </h2>
        </div>
        <p className="text-sm text-[#475569] dark:text-[#CBD5E1] max-w-md leading-relaxed">
          Every template, parser, and export routine runs strictly in your browser with
          deterministic layout guarantees.
        </p>
      </div>

      {/* Architectural 6-Column Asymmetric Bento Grid (used exclusively in Features) */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        {/* Cell 1: Live A4 Studio + Interactive Section Order (col-span-4) */}
        <motion.div
          {...cellMotion(0)}
          className="md:col-span-4 rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-6 sm:p-8 flex flex-col justify-between gap-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2.5 max-w-xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC]">
                <ArrowUpDown className="w-4 h-4" />
                <span>01 / STRUCTURE &amp; ORDERING</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Live A4 preview with reorderable sections across all {TEMPLATE_DEFINITIONS.length} templates
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                Move Experience, Education, or Projects into the lead slot once and every
                template—single-column or two-column—updates immediately without touching
                your copy.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#0B1020] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {sectionDemoOrder.map((item, idx) => (
                <div
                  key={item.id}
                  className="px-3 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums"
                >
                  <span className="font-mono text-[#3B5BDB] dark:text-[#748FFC] mr-1.5">
                    0{idx + 1}
                  </span>
                  {item.label}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={rotateSectionOrder}
              data-testid="bento-reorder-demo"
              className="min-h-[38px] px-3.5 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Cycle order
            </button>
          </div>
        </motion.div>

        {/* Cell 2: Private by Architecture — contrasting muted studio panel (col-span-2) */}
        <motion.div
          {...cellMotion(0.05)}
          className="md:col-span-2 rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-[#F3F4F0] dark:bg-[#161F36] p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#0F766E] dark:text-[#38D9A9]">
              <Lock className="w-4 h-4" />
              <span>02 / ZERO UPLOAD</span>
            </div>
            <p className="font-display text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              0 KB sent
            </p>
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Private browser-only storage
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {BRAND.storageNotice} Switch up to 3 local drafts or export portable
              <span className="font-mono text-xs ml-1">.json</span> backups anytime.
            </p>
          </div>

          <Link
            to="/privacy"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
          >
            <span>Inspect privacy model</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>

        {/* Cell 3: Vector A4 Print Blueprint — crisp dark architectural sheet card (col-span-2) */}
        <motion.div
          {...cellMotion(0.08)}
          className="md:col-span-2 rounded-xl border border-[#1E293B] bg-[#0F172A] dark:bg-[#121A2E] text-white p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#91A7FF]">
              <Printer className="w-4 h-4" />
              <span>03 / VECTOR A4 PDF</span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              Searchable PDFs with live hyperlinks
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Multi-page exports extend sidebars cleanly, embed an invisible selectable ATS
              text layer, and keep clickable email &amp; URL links.
            </p>
          </div>

          <dl className="pt-4 border-t border-slate-700/80 grid grid-cols-2 gap-3 font-mono text-[11px] text-slate-300">
            <div>
              <dt className="text-slate-400">FORMAT</dt>
              <dd className="text-white font-semibold mt-0.5">210 × 297 mm</dd>
            </div>
            <div>
              <dt className="text-slate-400">WATERMARK</dt>
              <dd className="text-[#38D9A9] font-semibold mt-0.5">None</dd>
            </div>
          </dl>
        </motion.div>

        {/* Cell 4: Smart PDF / Word / Scanned OCR Import Pipeline (col-span-4) */}
        <motion.div
          {...cellMotion(0.12)}
          className="md:col-span-4 rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC]">
              <FileUp className="w-4 h-4" />
              <span>04 / CLIENT-SIDE EXTRACTION</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Geometry-aware PDF, Word (.docx) &amp; Scanned OCR import
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Reconstructs reading order from x/y bounding coordinates, normalizes mixed
              date formats without cloud AI, and opens an interactive field-by-field diff
              screen before touching your saved draft.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#243049] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#475569] dark:text-[#CBD5E1]">
              <span>01 Coordinates</span>
              <span aria-hidden="true">→</span>
              <span>02 Section &amp; Date Parser</span>
              <span aria-hidden="true">→</span>
              <span>03 Field Review</span>
            </div>

            <Link
              to="/builder?import=1"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Import an existing file</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
