import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange } from '../../../lib/resume/sample-data';
import { getMutedOnColor } from '../../../lib/resume/color-utils';
import { ProfilePortrait } from './ProfilePortrait';
import {
  formatCertificationMeta,
  getExperienceBullets,
  prepareTemplateData,
} from './shared/template-helpers';
import { ContactInlineList, ResumeBulletList } from './shared/TemplatePrimitives';

interface TemplateProps {
  data: ResumeData;
}

export const CreativeTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { personal, summary, accentColor, photoSettings } = data;
  const {
    palette,
    validExperience,
    validEducation,
    validSkills,
    validLanguages,
    validProjects,
    validCertifications,
    orderedSectionIds,
    contactItems,
  } = prepareTemplateData(data);

  const headerText = palette.onAccentText;
  const headerMuted = getMutedOnColor(palette.hex, 0.88);
  const isLightBanner = headerText === '#0F172A';

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience" className="space-y-4">
          <div className="flex items-center gap-2.5" data-pdf-block>
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <h2 className="text-[13px] font-extrabold uppercase tracking-[0.12em] text-slate-900">
              Experience
            </h2>
          </div>

          <div className="space-y-4">
            {validExperience.map((exp) => {
              const dateRange = formatDateRange(
                exp.startDate,
                exp.endDate,
                exp.isCurrent
              );
              const bullets = getExperienceBullets(exp);
              return (
                <div
                  key={exp.id}
                  className="p-4 rounded-lg border border-slate-200/90 bg-slate-50/50 space-y-1.5"
                  data-pdf-block
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[14px] font-bold text-slate-900">
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                    {dateRange && (
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded shrink-0 tabular-nums"
                        style={{
                          backgroundColor: palette.lightBg,
                          color: palette.textHex,
                        }}
                      >
                        {dateRange}
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] font-semibold text-slate-600">
                    {exp.company}
                    {exp.location ? (
                      <span className="font-normal text-slate-500">
                        {' '}
                        · {exp.location}
                      </span>
                    ) : null}
                  </div>
                  <ResumeBulletList
                    bullets={bullets}
                    variant="disc"
                    listClassName="pt-1 space-y-1"
                    itemClassName="text-[12px] leading-[1.55] text-slate-700"
                  />
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (secId === 'education' && validEducation.length > 0) {
      return (
        <section key="education" className="space-y-3.5">
          <div className="flex items-center gap-2.5" data-pdf-block>
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <h2 className="text-[13px] font-extrabold uppercase tracking-[0.12em] text-slate-900">
              Education
            </h2>
          </div>

          <div className="space-y-3">
            {validEducation.map((edu) => {
              const dateRange = formatDateRange(
                edu.startDate,
                edu.endDate,
                false
              );
              return (
                <div
                  key={edu.id}
                  className="p-3.5 rounded-lg border border-slate-200/90 bg-slate-50/40 space-y-1"
                  data-pdf-block
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[13.5px] font-bold text-slate-900">
                      {edu.degree || 'Degree'}
                    </h3>
                    {dateRange && (
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded shrink-0 tabular-nums"
                        style={{
                          backgroundColor: palette.lightBg,
                          color: palette.textHex,
                        }}
                      >
                        {dateRange}
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] font-semibold text-slate-600">
                    {edu.institution}
                    {edu.location ? (
                      <span className="font-normal text-slate-500">
                        {' '}
                        · {edu.location}
                      </span>
                    ) : null}
                  </div>
                  {edu.description.trim() && (
                    <p className="text-[12px] text-slate-600 pt-0.5 leading-[1.55]">
                      {edu.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (secId === 'projects' && validProjects.length > 0) {
      return (
        <section key="projects" className="space-y-3.5">
          <div className="flex items-center gap-2.5" data-pdf-block>
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <h2 className="text-[13px] font-extrabold uppercase tracking-[0.12em] text-slate-900">
              Selected Projects
            </h2>
          </div>

          <div className="space-y-3">
            {validProjects.map((proj) => (
              <div
                key={proj.id}
                className="p-3.5 rounded-lg border border-slate-200/90 space-y-1"
                data-pdf-block
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className="text-[13.5px] font-bold text-slate-900 min-w-0 break-words">
                    {proj.title}
                  </h3>
                  {proj.url.trim() && (
                    <span
                      className="text-[11px] font-medium min-w-0 break-all"
                      style={{ color: palette.textHex }}
                    >
                      {proj.url}
                    </span>
                  )}
                </div>
                {proj.technologies.trim() && (
                  <div className="text-[11px] font-semibold text-slate-500">
                    {proj.technologies}
                  </div>
                )}
                {proj.description.trim() && (
                  <p className="text-[12px] leading-[1.55] text-slate-700">
                    {proj.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div className="w-full min-h-[1123px] bg-white text-[#0F172A] flex flex-col font-sans">
      {/* BOLD PROFESSIONAL HEADER BLOCK */}
      <header
        className="px-10 py-8 flex items-center justify-between gap-6"
        style={{ backgroundColor: palette.hex, color: headerText }}
        data-pdf-block
      >
        <div className="flex-1 space-y-2">
          {personal.jobTitle.trim() && (
            <div
              className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{
                backgroundColor: isLightBanner
                  ? 'rgba(15, 23, 42, 0.12)'
                  : 'rgba(255, 255, 255, 0.16)',
                color: headerText,
              }}
            >
              {personal.jobTitle}
            </div>
          )}
          <h1
            className="text-[30px] font-extrabold tracking-tight leading-tight"
            style={{ color: headerText }}
          >
            {personal.fullName || 'Your Name'}
          </h1>

          <ContactInlineList
            items={contactItems}
            showIconsFor="all"
            iconClassName="w-3.5 h-3.5 opacity-80 shrink-0"
            className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px]"
            style={{ color: headerMuted }}
          />
        </div>

        <ProfilePortrait
          personal={personal}
          photoSettings={photoSettings}
          sizePx={96}
          borderColor={
            isLightBanner ? 'rgba(15,23,42,0.35)' : 'rgba(255,255,255,0.5)'
          }
        />
      </header>

      {/* DISTINCTIVE ACCENT SUMMARY BLOCK */}
      {summary.trim() && (
        <div
          className="px-10 py-5 border-b border-slate-200"
          style={{ backgroundColor: palette.lightBg }}
          data-pdf-block
        >
          <p className="text-[12.5px] leading-[1.65] text-slate-800 font-medium whitespace-pre-line">
            {summary}
          </p>
        </div>
      )}

      {/* MODERN TWO-COLUMN BODY */}
      <div className="flex-1 px-10 py-7 grid grid-cols-12 gap-8">
        {/* LEFT MAIN COLUMN (8 cols — Experience, Education, Projects in sectionOrder) */}
        <div className="col-span-8 space-y-6">
          {orderedSectionIds.map((secId) => renderOrderedSection(secId))}
        </div>

        {/* RIGHT ACCENT COLUMN (4 cols) */}
        <div className="col-span-4 space-y-6">
          {validSkills.length > 0 && (
            <section
              className="p-4 rounded-xl border space-y-3"
              style={{
                backgroundColor: palette.lightBg,
                borderColor: palette.borderHex,
              }}
              data-pdf-block
            >
              <h2
                className="text-[11.5px] font-extrabold uppercase tracking-[0.12em]"
                style={{ color: palette.textHex }}
              >
                Toolkit & Skills
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {validSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 bg-white rounded-md text-[11px] font-semibold text-slate-800 border border-slate-200/80"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {validLanguages.length > 0 && (
            <section className="space-y-2.5" data-pdf-block>
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-sm shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
                <h2 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-slate-900">
                  Languages
                </h2>
              </div>
              <div className="space-y-2">
                {validLanguages.map((lang) => (
                  <div
                    key={lang.id}
                    className="flex items-center justify-between px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200/80 text-[11.5px]"
                  >
                    <span className="font-bold text-slate-800">
                      {lang.name}
                    </span>
                    <span
                      className="font-semibold text-[11px]"
                      style={{ color: palette.textHex }}
                    >
                      {lang.proficiency}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {validCertifications.length > 0 && (
            <section className="space-y-2.5" data-pdf-block>
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-sm shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
                <h2 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-slate-900">
                  Certifications
                </h2>
              </div>
              <div className="space-y-2.5">
                {validCertifications.map((cert) => {
                  const meta = formatCertificationMeta(cert);
                  return (
                    <div key={cert.id} className="text-[12px]">
                      <div className="font-bold text-slate-900 leading-snug">
                        {cert.name}
                      </div>
                      {meta && (
                        <div className="text-[11px] text-slate-600">{meta}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
