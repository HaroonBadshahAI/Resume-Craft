import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { CANONICAL_RESUME_SWATCHES } from '../config/brand';
import { SAMPLE_RESUME_DATA } from '../lib/resume/sample-data';
import { TEMPLATE_DEFINITIONS } from '../lib/resume/types';
import { Link } from '../lib/router';
import { ScaledResumeSheet } from '../components/resume/ScaledResumeSheet';
import { SiteLayout } from '../components/site/SiteLayout';
import NotFoundPage from './NotFoundPage';

interface TemplateDetailPageProps {
  slug: string;
}

export default function TemplateDetailPage({ slug }: TemplateDetailPageProps) {
  const template = TEMPLATE_DEFINITIONS.find((tpl) => tpl.id === slug);
  const [accentColor, setAccentColor] = useState<string>(
    CANONICAL_RESUME_SWATCHES[1]
  );

  if (!template) {
    return <NotFoundPage />;
  }

  const previewResume = {
    ...SAMPLE_RESUME_DATA,
    selectedTemplate: template.id,
    accentColor,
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
          {/* Left Editorial Spec Dossier */}
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-3">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
                {template.category} · {template.badge}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                {template.name}
              </h1>
              <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {template.description}
              </p>
            </div>

            {/* Interactive Accent Color Preview Control */}
            <div className="py-4 border-y border-[#E5E7EB] dark:border-[#243049] flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Test Accent Ink
              </span>
              <div className="flex items-center gap-2" aria-label="Preview template accent color">
                {CANONICAL_RESUME_SWATCHES.map((hex) => {
                  const selected = accentColor.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Test accent color ${hex}`}
                      aria-pressed={selected}
                      onClick={() => setAccentColor(hex)}
                      className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                        selected
                          ? 'scale-115 ring-2 ring-offset-2 ring-[#0F172A] dark:ring-[#F1F5F9] dark:ring-offset-[#0B1020]'
                          : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-[#F1F5F9]">
                Architecture Specs
              </h2>
              <ul className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-y border-[#E5E7EB] dark:border-[#243049] text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
                <li className="py-3 flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                  <span>True 210 × 297 mm A4 export with selectable ATS text</span>
                </li>
                <li className="py-3 flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                  <span>
                    {template.supportsPhotoByDefault
                      ? 'Supports optional portrait photo with zoom & shape crop'
                      : 'Text-led header optimized for conservative ATS pipelines'}
                  </span>
                </li>
                <li className="py-3 flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                  <span>Full section reordering and custom accent hex picker</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/builder?template=${template.id}`}
                data-testid="use-template-in-builder"
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold rounded-lg bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] transition-colors"
              >
                <span>Use This Template in Builder</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Responsive Specimen Stage */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#E5E7EB] dark:border-[#243049] atelier-drafting-grid p-4 sm:p-8">
              <ScaledResumeSheet
                data={previewResume}
                maxScale={0.84}
                showPageGuides
                className="drop-shadow-[0_20px_44px_rgba(0,0,0,0.48)]"
              />
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
