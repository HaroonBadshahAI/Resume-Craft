import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange } from '../../../lib/resume/sample-data';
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

/**
 * Template 15: Prism Modular (Accent Ribbon Header & Hairline Bento Cards)
 */
export const PrismTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { personal, summary, photoSettings } = data;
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
    hasVisiblePhoto,
  } = prepareTemplateData(data);

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience" className="space-y-2.5">
          <div data-pdf-block className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-xs shrink-0"
              style={{ backgroundColor: palette.hex }}
            />
            <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900">
              Experience
            </h2>
          </div>

          <div className="space-y-3">
            {validExperience.map((exp) => {
              const dateStr = formatDateRange(
                exp.startDate,
                exp.endDate,
                exp.isCurrent
              );
              const bullets = getExperienceBullets(exp);

              return (
                <div
                  key={exp.id}
                  data-pdf-block
                  className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-bold text-slate-950 inline">
                        {exp.jobTitle || 'Role Title'}
                      </h3>
                      {exp.company && (
                        <span
                          className="text-[12px] font-semibold ml-2"
                          style={{ color: palette.textHex }}
                        >
                          {exp.company}
                        </span>
                      )}
                    </div>
                    <div className="text-[10.5px] font-medium text-slate-500 shrink-0 tabular-nums">
                      {[dateStr, exp.location].filter(Boolean).join(' · ')}
                    </div>
                  </div>

                  <ResumeBulletList
                    bullets={bullets}
                    variant="chevron"
                    markerColor={palette.textHex}
                    listClassName="space-y-1"
                    itemClassName="text-[11.2px] leading-[1.52] text-slate-700"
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
        <section key="education" className="space-y-2.5">
          <div data-pdf-block className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-xs shrink-0"
              style={{ backgroundColor: palette.hex }}
            />
            <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900">
              Education
            </h2>
          </div>

          <div
            className={`grid gap-3 ${
              validEducation.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {validEducation.map((edu) => {
              const dateStr = formatDateRange(
                edu.startDate,
                edu.endDate,
                false
              );
              return (
                <div
                  key={edu.id}
                  data-pdf-block
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/40 space-y-0.5"
                >
                  <h3 className="text-[12px] font-bold text-slate-950 leading-snug">
                    {edu.degree}
                  </h3>
                  <div
                    className="text-[11px] font-semibold"
                    style={{ color: palette.textHex }}
                  >
                    {edu.institution}
                  </div>
                  {(dateStr || edu.location) && (
                    <div className="text-[10px] text-slate-500">
                      {[dateStr, edu.location].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  {edu.description.trim() && (
                    <p className="text-[10.5px] text-slate-600 pt-0.5">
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
        <section key="projects" className="space-y-2.5">
          <div data-pdf-block className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-xs shrink-0"
              style={{ backgroundColor: palette.hex }}
            />
            <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900">
              Projects
            </h2>
          </div>

          <div
            className={`grid gap-3 ${
              validProjects.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {validProjects.map((proj) => (
              <div
                key={proj.id}
                data-pdf-block
                className="p-3 rounded-lg border border-slate-200 border-t-2 space-y-1"
                style={{ borderTopColor: palette.hex }}
              >
                <div className="flex items-baseline justify-between gap-2 min-w-0">
                  <h3 className="text-[12px] font-bold text-slate-950 min-w-0 break-words">
                    {proj.title}
                  </h3>
                  {proj.url.trim() && (
                    <span
                      className="text-[10px] font-medium break-all"
                      style={{ color: palette.textHex }}
                    >
                      {proj.url}
                    </span>
                  )}
                </div>
                {proj.technologies.trim() && (
                  <div className="text-[10px] font-mono text-slate-500">
                    {proj.technologies}
                  </div>
                )}
                {proj.description.trim() && (
                  <p className="text-[11px] text-slate-700 leading-relaxed">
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
    <div className="w-full min-h-[1123px] bg-white text-slate-900 font-sans">
      {/* Top Accent Ribbon */}
      <div className="h-2.5 w-full" style={{ backgroundColor: palette.hex }} />

      <div className="px-10 py-8 space-y-5">
        {/* Modular Header Card */}
        <header
          data-pdf-block
          className="p-5 rounded-xl border flex items-start justify-between gap-5"
          style={{
            backgroundColor: palette.lightBg,
            borderColor: palette.borderHex,
          }}
        >
          <div className="flex-1 space-y-2 min-w-0">
            <div>
              <h1 className="text-[28px] font-extrabold tracking-tight text-slate-950 leading-tight">
                {personal.fullName || 'Your Full Name'}
              </h1>
              {personal.jobTitle.trim() && (
                <p
                  className="text-[13px] font-bold mt-0.5"
                  style={{ color: palette.secondaryHex }}
                >
                  {personal.jobTitle}
                </p>
              )}
            </div>

            <ContactInlineList
              items={contactItems}
              showIconsFor="all"
              iconClassName="w-3 h-3 shrink-0"
              className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[10.8px] text-slate-700"
            />
          </div>

          {hasVisiblePhoto && (
            <ProfilePortrait
              personal={personal}
              photoSettings={photoSettings}
              sizePx={74}
              borderColor={palette.hex}
            />
          )}
        </header>

        {summary.trim() && (
          <section
            data-pdf-block
            className="p-4 rounded-lg border border-slate-200 bg-white"
          >
            <p className="text-[11.4px] leading-[1.6] text-slate-700 whitespace-pre-line">
              {summary}
            </p>
          </section>
        )}

        {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

        {(validSkills.length > 0 ||
          validLanguages.length > 0 ||
          validCertifications.length > 0) && (
          <section
            data-pdf-block
            className="grid grid-cols-12 gap-3"
          >
            {validSkills.length > 0 && (
              <div
                className={`${
                  validLanguages.length > 0 || validCertifications.length > 0
                    ? 'col-span-7'
                    : 'col-span-12'
                } p-3.5 rounded-lg border border-slate-200 space-y-2`}
              >
                <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-900">
                  Skills Matrix
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {validSkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-[10.5px] font-semibold px-2 py-0.5 rounded-sm border"
                      style={{
                        backgroundColor: palette.lightBg,
                        borderColor: palette.borderHex,
                        color: palette.secondaryHex,
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(validLanguages.length > 0 || validCertifications.length > 0) && (
              <div
                className={`${
                  validSkills.length > 0 ? 'col-span-5' : 'col-span-12'
                } p-3.5 rounded-lg border border-slate-200 space-y-2.5`}
              >
                {validLanguages.length > 0 && (
                  <div className="space-y-1">
                    <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-900">
                      Languages
                    </h2>
                    <div className="space-y-0.5 text-[11px]">
                      {validLanguages.map((lang) => (
                        <div key={lang.id} className="flex justify-between">
                          <span className="font-semibold text-slate-900">
                            {lang.name}
                          </span>
                          <span className="text-slate-500">
                            {lang.proficiency}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {validCertifications.length > 0 && (
                  <div className="space-y-1">
                    <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-900">
                      Certifications
                    </h2>
                    <div className="space-y-1 text-[10.5px]">
                      {validCertifications.map((cert) => {
                        const meta = formatCertificationMeta(cert);
                        return (
                          <div key={cert.id} className="text-slate-800">
                            <span className="font-semibold">{cert.name}</span>
                            {meta ? (
                              <span className="text-slate-500"> · {meta}</span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
