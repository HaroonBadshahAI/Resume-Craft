import React from 'react';
import { BRAND } from '../../config/brand';
import { Link } from '../../lib/router';
import { ThemeToggle } from './ThemeToggle';

export const SiteFooter: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer
      data-testid="site-footer"
      className="border-t border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-[#475569] dark:text-[#CBD5E1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand Summary Column */}
          <div className="md:col-span-5 space-y-3">
            <Link
              to="/"
              className="inline-block font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
            >
              {BRAND.name}
            </Link>
            <p className="text-sm leading-relaxed max-w-sm">
              {BRAND.tagline}
            </p>
            <p className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
              {BRAND.shortPromise}
            </p>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]/80 max-w-sm">
              {BRAND.storageNotice}
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {BRAND.footerColumns.map((col) => (
              <div key={col.heading} className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9]">
                  {col.heading}
                </h2>
                <ul className="space-y-2 text-sm">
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

        {/* Bottom Legal & Theme Strip */}
        <div className="pt-8 border-t border-[#E5E7EB] dark:border-[#243049] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              &copy; {year} {BRAND.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>No tracking cookies</span>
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
