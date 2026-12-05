import React, { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { Link, useRouter } from '../../lib/router';
import { ThemeToggle } from './ThemeToggle';

export const SiteNavbar: React.FC = () => {
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      data-testid="site-navbar"
      className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FAFAF7]/90 dark:bg-[#0B1020]/90 border-b border-[#E5E7EB] dark:border-[#243049]"
    >
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
        {/* Zone 1: Editorial Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-baseline gap-0.5 font-display text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC] rounded"
        >
          <span>{BRAND.name}</span>
          <span
            aria-hidden="true"
            className="inline-block w-1.5 h-1.5 rounded-full bg-[#3B5BDB] dark:bg-[#748FFC] ml-0.5"
          />
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary site navigation"
          className="hidden md:flex items-center h-full gap-8"
        >
          {BRAND.navLinks.map((item) => {
            const isActive =
              pathname === item.to ||
              (item.to !== '/' && pathname.startsWith(`${item.to}/`));
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={`h-full inline-flex items-center text-[13.5px] font-semibold tracking-tight transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'border-[#3B5BDB] dark:border-[#748FFC] text-[#0F172A] dark:text-[#F1F5F9]'
                    : 'border-transparent text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Theme Control + Single Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex">
            <ThemeToggle testId="navbar-theme-toggle" />
          </div>

          <Link
            to="/builder"
            data-testid="navbar-open-builder"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 text-xs sm:text-[13px] font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
          >
            <span>Open Builder</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] dark:border-[#243049] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#121A2E] transition-colors cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          data-testid="site-mobile-menu"
          className="md:hidden border-t border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] px-4 py-4 space-y-3"
        >
          <nav aria-label="Mobile site navigation" className="flex flex-col divide-y divide-[#E5E7EB] dark:divide-[#243049]">
            {BRAND.navLinks.map((item) => {
              const isActive =
                pathname === item.to ||
                (item.to !== '/' && pathname.startsWith(`${item.to}/`));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`min-h-[44px] px-1 flex items-center justify-between text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#3B5BDB] dark:text-[#748FFC]'
                      : 'text-[#0F172A] dark:text-[#F1F5F9]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-50" />
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#243049] flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
              Appearance
            </span>
            <ThemeToggle variant="segmented" testId="mobile-theme-toggle" />
          </div>
        </div>
      )}
    </header>
  );
};
