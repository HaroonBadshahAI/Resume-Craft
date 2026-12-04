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

const STUDIO_INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors';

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
    <div className="space-y-5">
      {/* Personal Information Card */}
      <section
        id="editor-personal"
        className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] p-5 sm:p-6 space-y-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="border-b border-[#E5E7EB] dark:border-[#243049] pb-3.5">
          <h2 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
            Personal Information
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
            Contact details, social profiles, and headline shown at the top of your resume.
          </p>
        </div>

        {/* Profile Photo Uploader */}
        <PhotoUploader />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="input-full-name"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
            >
              Full Name
            </label>
            <input
              id="input-full-name"
              type="text"
              value={personal.fullName}
              onChange={(e) => updatePersonal({ fullName: e.target.value })}
              placeholder="e.g. Ayesha Khan"
              className={STUDIO_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-job-title"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
            >
              Professional Job Title
            </label>
            <input
              id="input-job-title"
              type="text"
              value={personal.jobTitle}
              onChange={(e) => updatePersonal({ jobTitle: e.target.value })}
              placeholder="e.g. Senior Digital Marketing Manager"
              className={STUDIO_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-email"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
            >
              Email Address
            </label>
            <input
              id="input-email"
              type="email"
              value={personal.email}
              onChange={(e) => updatePersonal({ email: e.target.value })}
              placeholder="e.g. ayesha.khan@example.com"
              className={STUDIO_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-phone"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
            >
              Phone Number
            </label>
            <input
              id="input-phone"
              type="tel"
              value={personal.phone}
              onChange={(e) => updatePersonal({ phone: e.target.value })}
              placeholder="e.g. +971 50 123 4567"
              className={STUDIO_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-location"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
            >
              City / Country
            </label>
            <input
              id="input-location"
              type="text"
              value={personal.location}
              onChange={(e) => updatePersonal({ location: e.target.value })}
              placeholder="e.g. Dubai, UAE"
              className={STUDIO_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="input-linkedin"
              className="flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
            >
              <SocialLinkIcon
                platform="linkedin"
                className="w-3.5 h-3.5 text-slate-500"
              />
              <span>LinkedIn URL</span>
            </label>
            <input
              id="input-linkedin"
              type="url"
              value={personal.linkedin}
              onChange={(e) => updatePersonal({ linkedin: e.target.value })}
              placeholder="e.g. linkedin.com/in/ayesha-khan-demo"
              className={STUDIO_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="input-website"
              className="flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#CBD5E1]"
            >
              <SocialLinkIcon
                platform="portfolio"
                className="w-3.5 h-3.5 text-slate-500"
              />
              <span>Website / Portfolio</span>
            </label>
            <input
              id="input-website"
              type="url"
              value={personal.website}
              onChange={(e) => updatePersonal({ website: e.target.value })}
              placeholder="e.g. ayeshakhan.marketing"
              className={STUDIO_INPUT_CLASS}
            />
          </div>
        </div>

        {/* Custom Links Section (GitHub, LinkedIn, Portfolio, etc.) */}
        <div
          data-testid="custom-links-section"
          className="pt-4 border-t border-[#E5E7EB] dark:border-[#243049] space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
                <span>Custom Social &amp; Portfolio Links</span>
              </h3>
              <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                Platform icons appear automatically when you add LinkedIn, GitHub, Portfolio, or social URLs.
              </p>
            </div>

            <button
              type="button"
              data-testid="add-custom-link-btn"
              onClick={() => addCustomLink('GitHub', '')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200/80 dark:hover:bg-[#243049] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Link</span>
            </button>
          </div>

          {/* Quick Add Presets with Social Icons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400 mr-1">
              Quick add:
            </span>
            {QUICK_SOCIAL_LINK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                data-testid={`quick-add-link-${preset.platform}`}
                onClick={() => addCustomLink(preset.label, '')}
                className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#121A2E] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049] rounded-md transition-colors cursor-pointer"
              >
                <SocialLinkIcon
                  platform={preset.platform}
                  className="w-3 h-3 text-[#475569] dark:text-[#CBD5E1]"
                />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>

          {/* Custom Link Items with Live Social Icon Detection */}
          {customLinks.length > 0 && (
            <div className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-t border-[#E5E7EB] dark:border-[#243049] pt-1">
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
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center py-2.5"
                  >
                    <div className="sm:col-span-4 flex items-center gap-2">
                      <span
                        title={`Detected icon: ${platformMeta.displayName}`}
                        className="w-8 h-8 rounded-lg bg-[#F3F4F0] dark:bg-[#18223A] flex items-center justify-center text-[#0F172A] dark:text-[#F1F5F9] shrink-0"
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
                        className="w-full px-2.5 py-1.5 text-xs font-semibold bg-[#FAFAF7] dark:bg-[#0B1020] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 focus:border-[#3B5BDB]"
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
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FAFAF7] dark:bg-[#0B1020] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 focus:border-[#3B5BDB]"
                      />
                    </div>

                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        data-testid={`remove-custom-link-${idx}`}
                        onClick={() => removeCustomLink(link.id)}
                        aria-label={`Remove custom link ${link.label || idx + 1}`}
                        className="p-1.5 text-slate-400 hover:text-[#E03131] dark:hover:text-[#FF6B6B] hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition-colors cursor-pointer"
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
        className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#243049] pb-3.5">
          <div>
            <h2 className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight">
              Professional Summary
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
              Aim for 40+ words highlighting your core expertise and measurable impact.
            </p>
          </div>

          <button
            type="button"
            onClick={writeSummaryForMe}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-[#F3F4F0] dark:bg-[#18223A] hover:bg-slate-200/80 dark:hover:bg-[#243049] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5 text-[#3B5BDB] dark:text-[#748FFC]" />
            <span>Write it for me</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="input-summary" className="font-medium text-[#475569] dark:text-[#CBD5E1]">
              Summary Text
            </label>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                summaryWords >= 40
                  ? 'text-[#12B886] dark:text-[#38D9A9] font-semibold'
                  : 'text-[#475569] dark:text-[#CBD5E1]'
              }`}
            >
              {summaryWords} {summaryWords === 1 ? 'word' : 'words'}{' '}
              {summaryWords >= 40 ? '· ATS target met' : '· 40+ recommended'}
            </span>
          </div>
          <textarea
            id="input-summary"
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Summarize your professional background, core skills, and impact..."
            className="w-full px-3 py-2.5 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors leading-relaxed"
          />
        </div>
      </section>
    </div>
  );
};
