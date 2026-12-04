import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { Link, useRouter } from '../../lib/router';
import { ThemeToggle } from './ThemeToggle';

export const SiteNavbar: React.FC = () => {
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      data-testid="site-navbar"
      className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FAFAF7]/85 dark:bg-[#0B1020]/85 border-b border-[#E5E7EB] dark:border-[#243049]"
    >
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean text wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC] rounded-md"
        >
          {BRAND.name}
        </Link>

        {/* Zone 2: 4 clean single-line text links */}
        <nav
          aria-label="Primary site navigation"
          className="hidden md:flex items-center gap-7"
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
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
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

        {/* Zone 3: Theme switcher + 1 primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex">
            <ThemeToggle testId="navbar-theme-toggle" />
          </div>

          <Link
            to="/builder"
            data-testid="navbar-open-builder"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
          >
            Open Builder
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden h-11 w-11 inline-flex items-center justify-center rounded-xl text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F3F4F0] dark:hover:bg-[#121A2E] transition-colors cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          data-testid="site-mobile-menu"
          className="md:hidden border-t border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] px-4 py-4 space-y-3"
        >
          <nav aria-label="Mobile site navigation" className="flex flex-col gap-1">
            {BRAND.navLinks.map((item) => {
              const isActive =
                pathname === item.to ||
                (item.to !== '/' && pathname.startsWith(`${item.to}/`));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`min-h-[44px] px-3 rounded-xl flex items-center text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F3F4F0] dark:bg-[#18223A] text-[#0F172A] dark:text-[#F1F5F9] font-semibold'
                      : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {item.label}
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
