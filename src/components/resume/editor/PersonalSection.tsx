import React from 'react';
import { useResumeStore } from '../../../lib/resume/store';
import {
  QUICK_SOCIAL_LINK_PRESETS,
  detectSocialPlatform,
  getSocialPlatformMeta,
} from '../../../lib/resume/social-links';
import { PhotoUploader } from '../PhotoUploader';
import { SocialLinkIcon } from '../SocialLinkIcon';
import { Wand2, Plus, Trash2, Link2 } from 'lucide-react';

export const PersonalSection: React.FC = () => {
  const personal = useResumeStore((s) => s.resume.personal);
  const summary = useResumeStore((s) => s.resume.summary);
  const updatePersonal = useResumeStore((s) => s.updatePersonal);
  const addCustomLink = useResumeStore((s) => s.addCustomLink);
  const updateCustomLink = useResumeStore((s) => s.updateCustomLink);
  const removeCustomLink = useResumeStore((s) => s.removeCustomLink);
  const setSummary = useResumeStore((s) => s.setSummary);
  const writeSummaryForMe = useResumeStore((s) => s.writeSummaryForMe);

  const customLinks = personal.customLinks || [];

  const summaryWords = summary.trim()
    ? summary.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Personal Information Card */}
      <section
        id="editor-personal"
        className="bg-white rounded-xl border border-slate-200 p-5 space-y-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Contact details, social profiles, and headline shown at the top of your resume.
          </p>
        </div>

        {/* Profile Photo Uploader */}
        <PhotoUploader />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="input-full-name"
              className="block text-xs font-semibold text-slate-700"
            >
              Full Name
            </label>
            <input
              id="input-full-name"
              type="text"
              value={personal.fullName}
              onChange={(e) => updatePersonal({ fullName: e.target.value })}
              placeholder="e.g. Ayesha Khan"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-job-title"
              className="block text-xs font-semibold text-slate-700"
            >
              Professional Job Title
            </label>
            <input
              id="input-job-title"
              type="text"
              value={personal.jobTitle}
              onChange={(e) => updatePersonal({ jobTitle: e.target.value })}
              placeholder="e.g. Senior Digital Marketing Manager"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-email"
              className="block text-xs font-semibold text-slate-700"
            >
              Email Address
            </label>
            <input
              id="input-email"
              type="email"
              value={personal.email}
              onChange={(e) => updatePersonal({ email: e.target.value })}
              placeholder="e.g. ayesha.khan@example.com"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-phone"
              className="block text-xs font-semibold text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="input-phone"
              type="tel"
              value={personal.phone}
              onChange={(e) => updatePersonal({ phone: e.target.value })}
              placeholder="e.g. +971 50 123 4567"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-location"
              className="block text-xs font-semibold text-slate-700"
            >
              City / Country
            </label>
            <input
              id="input-location"
              type="text"
              value={personal.location}
              onChange={(e) => updatePersonal({ location: e.target.value })}
              placeholder="e.g. Dubai, UAE"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-linkedin"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <SocialLinkIcon
                platform="linkedin"
                className="w-3.5 h-3.5 text-indigo-600"
              />
              <span>LinkedIn URL</span>
            </label>
            <input
              id="input-linkedin"
              type="url"
              value={personal.linkedin}
              onChange={(e) => updatePersonal({ linkedin: e.target.value })}
              placeholder="e.g. linkedin.com/in/ayesha-khan-demo"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="input-website"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <SocialLinkIcon
                platform="portfolio"
                className="w-3.5 h-3.5 text-indigo-600"
              />
              <span>Website / Portfolio</span>
            </label>
            <input
              id="input-website"
              type="url"
              value={personal.website}
              onChange={(e) => updatePersonal({ website: e.target.value })}
              placeholder="e.g. ayeshakhan.marketing"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors"
            />
          </div>
        </div>

        {/* Custom Links Section (GitHub, LinkedIn, Portfolio, etc.) */}
        <div
          data-testid="custom-links-section"
          className="pt-4 border-t border-slate-100 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Custom Social & Portfolio Links</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Add LinkedIn, GitHub, Portfolio, Behance, Medium, or custom links — social icons appear automatically.
              </p>
            </div>

            <button
              type="button"
              data-testid="add-custom-link-btn"
              onClick={() => addCustomLink('GitHub', '')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Link</span>
            </button>
          </div>

          {/* Quick Add Presets with Social Icons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 mr-1">
              Quick add:
            </span>
            {QUICK_SOCIAL_LINK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                data-testid={`quick-add-link-${preset.platform}`}
                onClick={() => addCustomLink(preset.label, '')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200/70 hover:border-indigo-200 rounded-md transition-colors cursor-pointer"
              >
                <SocialLinkIcon
                  platform={preset.platform}
                  className="w-3 h-3 text-indigo-600"
                />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>

          {/* Custom Link Items with Live Social Icon Detection */}
          {customLinks.length > 0 && (
            <div className="space-y-2.5 pt-1">
              {customLinks.map((link, idx) => {
                const detectedPlatform = detectSocialPlatform(
                  link.label,
                  link.url
                );
                const platformMeta = getSocialPlatformMeta(detectedPlatform);
                return (
                  <div
                    key={link.id}
                    data-testid={`custom-link-row-${idx}`}
                    data-social-platform={detectedPlatform}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-2.5 rounded-lg bg-slate-50/70 border border-slate-200/80"
                  >
                    <div className="sm:col-span-4 flex items-center gap-2">
                      <span
                        title={`Detected icon: ${platformMeta.displayName}`}
                        className="w-7 h-7 rounded-md bg-indigo-50 border border-indigo-200/80 flex items-center justify-center text-indigo-600 shrink-0"
                      >
                        <SocialLinkIcon
                          label={link.label}
                          url={link.url}
                          data-testid={`custom-link-icon-${idx}`}
                          className="w-3.5 h-3.5"
                        />
                      </span>
                      <input
                        type="text"
                        aria-label={`Custom link label ${idx + 1}`}
                        data-testid={`custom-link-label-${idx}`}
                        value={link.label}
                        onChange={(e) =>
                          updateCustomLink(link.id, { label: e.target.value })
                        }
                        placeholder="Label (e.g. GitHub)"
                        className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                      />
                    </div>

                    <div className="sm:col-span-7">
                      <input
                        type="url"
                        aria-label={`Custom link URL ${idx + 1}`}
                        data-testid={`custom-link-url-${idx}`}
                        value={link.url}
                        onChange={(e) =>
                          updateCustomLink(link.id, { url: e.target.value })
                        }
                        placeholder={`e.g. ${platformMeta.placeholder}`}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                      />
                    </div>

                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        data-testid={`remove-custom-link-${idx}`}
                        onClick={() => removeCustomLink(link.id)}
                        aria-label={`Remove custom link ${link.label || idx + 1}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Professional Summary Card */}
      <section
        id="editor-summary"
        className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Professional Summary</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Aim for 40+ words highlighting your core expertise and value proposition.
            </p>
          </div>

          <button
            type="button"
            onClick={writeSummaryForMe}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Write it for me</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="input-summary" className="font-semibold text-slate-700">
              Summary Text
            </label>
            <span
              className={`font-mono tabular-nums ${
                summaryWords >= 40 ? 'text-emerald-600 font-semibold' : 'text-slate-500'
              }`}
            >
              {summaryWords} {summaryWords === 1 ? 'word' : 'words'}{' '}
              {summaryWords >= 40 ? '(ATS target met)' : '(40+ words recommended)'}
            </span>
          </div>
          <textarea
            id="input-summary"
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Summarize your professional background, core skills, and impact..."
            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-colors leading-relaxed"
          />
        </div>
      </section>
    </div>
  );
};
