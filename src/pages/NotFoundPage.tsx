import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';

export default function NotFoundPage() {
  return (
    <SiteLayout
      title="Page Not Found"
      description="The page you requested could not be found."
    >
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-6">
        <p className="font-mono text-sm font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
          Error 404
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
          Page not found
        </h1>
        <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] max-w-md mx-auto leading-relaxed">
          The URL you visited does not exist. Head back to the home page or jump directly
          into the resume builder.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center h-11 px-5 text-sm font-semibold rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors"
          >
            Back to Home
          </Link>
          <Link
            to="/builder"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors"
          >
            <span>Open Builder</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}
