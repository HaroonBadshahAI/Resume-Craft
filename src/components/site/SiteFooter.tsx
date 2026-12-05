import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { Link } from '../../lib/router';
import { ThemeToggle } from './ThemeToggle';

export const SiteFooter: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer
      data-testid="site-footer"
      className="border-t border-[#E5E7EB] dark:border-[#243049] bg-[#F3F4F0]/75 dark:bg-[#080C18] text-[#475569] dark:text-[#CBD5E1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
        {/* Top Architectural Promise Row */}
        <div className="pb-8 border-b border-[#E5E7EB] dark:border-[#243049] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <Link
              to="/"
              className="font-display text-xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
            >
              {BRAND.name}
            </Link>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              {BRAND.shortPromise}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold">
            <Link
              to="/builder"
              className="inline-flex items-center gap-1 text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors whitespace-nowrap"
            >
              <span>Launch Builder</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/builder?import=1"
              className="inline-flex items-center gap-1 text-[#475569] dark:text-[#CBD5E1] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors whitespace-nowrap"
            >
              <span>Import PDF / DOCX</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Middle Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <p className="text-sm leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] max-w-sm">
              {BRAND.tagline}
            </p>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]/90 leading-relaxed max-w-sm">
              {BRAND.storageNotice}
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {BRAND.footerColumns.map((col) => (
              <div key={col.heading} className="space-y-3">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0F172A] dark:text-[#F1F5F9]">
                  {col.heading}
                </h2>
                <ul className="space-y-2.5 text-sm">
                  {col.links.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal & Appearance Strip */}
        <div className="pt-8 border-t border-[#E5E7EB] dark:border-[#243049] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              &copy; {year} {BRAND.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{BRAND.uiPolicyNote}</span>
            <span aria-hidden="true">·</span>
            <a
              href={`mailto:${BRAND.supportEmail}`}
              className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
            >
              {BRAND.supportEmail}
            </a>
          </div>

          <ThemeToggle variant="segmented" testId="footer-theme-toggle" />
        </div>
      </div>
    </footer>
  );
};
