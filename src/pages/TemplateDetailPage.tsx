import React from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { TEMPLATE_DEFINITIONS } from '../lib/resume/types';
import { SAMPLE_RESUME_DATA } from '../lib/resume/sample-data';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';
import { ResumeDocument } from '../components/resume/ResumeDocument';
import NotFoundPage from './NotFoundPage';

interface TemplateDetailPageProps {
  slug: string;
}

export default function TemplateDetailPage({ slug }: TemplateDetailPageProps) {
  const template = TEMPLATE_DEFINITIONS.find((tpl) => tpl.id === slug);

  if (!template) {
    return <NotFoundPage />;
  }

  const previewResume = {
    ...SAMPLE_RESUME_DATA,
    selectedTemplate: template.id,
  };

  return (
    <SiteLayout
      title={`${template.name} Resume Template`}
      description={template.description}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div>
          <Link
            to="/templates"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all templates</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
                {template.category} · {template.badge}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                {template.name}
              </h1>
              <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {template.description}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] p-5 space-y-3 text-sm">
              <h2 className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Included layout features
              </h2>
              <ul className="space-y-2 text-xs text-[#475569] dark:text-[#CBD5E1]">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                  <span>True A4 pagination with clean multi-page breaks</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                  <span>
                    {template.supportsPhotoByDefault
                      ? 'Portrait photo supported with crop & zoom controls'
                      : 'Text-focused header optimized for strict ATS pipelines'}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                  <span>Full section reordering and unlimited custom accent colors</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/builder?template=${template.id}`}
                data-testid="use-template-in-builder"
                className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold rounded-xl bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors"
              >
                <span>Use This Template in Builder</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 overflow-x-auto pb-2">
            <div className="w-full max-w-[794px] mx-auto rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white shadow-lg overflow-hidden">
              <ResumeDocument data={previewResume} showPageGuides={false} />
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
