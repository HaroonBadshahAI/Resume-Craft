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
 * Template 21: Nova Framed (Structured Single-Column Hairline Modules, ATS-Compliant)
 */
export const NovaTemplate: React.FC<TemplateProps> = ({ data }) => {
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
        <section
          key="experience"
          className="rounded-lg border border-slate-200 p-4 space-y-3"
        >
          <div data-pdf-block className="flex items-center justify-between">
            <h2
              className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
              style={{ color: palette.textHex }}
            >
              Work Experience
            </h2>
            <span className="text-[10px] font-mono text-slate-400 tabular-nums">
              {validExperience.length}{' '}
              {validExperience.length === 1 ? 'Role' : 'Roles'}
            </span>
          </div>

          <div className="divide-y divide-slate-100 space-y-3">
            {validExperience.map((exp, idx) => {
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
                  className={idx > 0 ? 'pt-3 space-y-1' : 'space-y-1'}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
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
                    <span className="text-[10.5px] text-slate-500 font-medium tabular-nums shrink-0">
                      {[dateStr, exp.location].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  <ResumeBulletList
                    bullets={bullets}
                    variant="chevron"
                    markerColor={palette.hex}
                    listClassName="mt-1.5 space-y-1"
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
        <section
          key="education"
          className="rounded-lg border border-slate-200 p-4 space-y-2.5"
        >
          <h2
            data-pdf-block
            className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: palette.textHex }}
          >
            Education
          </h2>
          <div className="space-y-2.5">
            {validEducation.map((edu) => {
              const dateStr = formatDateRange(
                edu.startDate,
                edu.endDate,
                false
              );
              return (
                <div key={edu.id} data-pdf-block>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[12.5px] font-bold text-slate-950">
                      {edu.degree}
                    </h3>
                    {dateStr && (
                      <span className="text-[10.5px] text-slate-500 shrink-0 tabular-nums">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  <div
                    className="text-[11.5px] font-semibold"
                    style={{ color: palette.textHex }}
                  >
                    {[edu.institution, edu.location].filter(Boolean).join(' · ')}
                  </div>
                  {edu.description.trim() && (
                    <p className="text-[11px] text-slate-600 mt-0.5">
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
        <section
          key="projects"
          className="rounded-lg border border-slate-200 p-4 space-y-2.5"
        >
          <h2
            data-pdf-block
            className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: palette.textHex }}
          >
            Projects
          </h2>
          <div className="space-y-2.5">
            {validProjects.map((proj) => (
              <div key={proj.id} data-pdf-block className="space-y-0.5">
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
    <div className="w-full min-h-[1123px] bg-white text-slate-900 font-sans px-10 py-8 space-y-4">
      {/* Structured Header Box */}
      <header
        data-pdf-block
        className="rounded-lg border p-5 flex items-center justify-between gap-5"
        style={{ borderColor: palette.borderHex, backgroundColor: '#FFFFFF' }}
      >
        <div className="flex-1 min-w-0 space-y-2">
          <div>
            <h1 className="text-[28px] font-extrabold tracking-tight text-slate-950 leading-tight">
              {personal.fullName || 'Your Full Name'}
            </h1>
            {personal.jobTitle.trim() && (
              <p
                className="text-[13.5px] font-semibold mt-0.5"
                style={{ color: palette.textHex }}
              >
                {personal.jobTitle}
              </p>
            )}
          </div>
          <ContactInlineList
            items={contactItems}
            showIconsFor="all"
            iconClassName="w-3 h-3 shrink-0 text-slate-500"
            className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[10.8px] text-slate-600"
          />
        </div>

        {hasVisiblePhoto && (
          <ProfilePortrait
            personal={personal}
            photoSettings={photoSettings}
            sizePx={78}
            borderColor={palette.hex}
          />
        )}
      </header>

      {summary.trim() && (
        <section
          data-pdf-block
          className="rounded-lg border border-slate-200 p-4 space-y-1.5"
        >
          <h2
            className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: palette.textHex }}
          >
            Profile Summary
          </h2>
          <p className="text-[11.3px] leading-[1.58] text-slate-700 whitespace-pre-line">
            {summary}
          </p>
        </section>
      )}

      {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

      {(validSkills.length > 0 ||
        validLanguages.length > 0 ||
        validCertifications.length > 0) && (
        <section data-pdf-block className="grid grid-cols-12 gap-3.5">
          {validSkills.length > 0 && (
            <div
              className={`${
                validLanguages.length > 0 || validCertifications.length > 0
                  ? 'col-span-7'
                  : 'col-span-12'
              } rounded-lg border border-slate-200 p-4 space-y-2`}
            >
              <h2
                className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: palette.textHex }}
              >
                Skills
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {validSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-sm border"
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
              } rounded-lg border border-slate-200 p-4 space-y-2.5`}
            >
              {validLanguages.length > 0 && (
                <div className="space-y-1">
                  <h2
                    className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
                    style={{ color: palette.textHex }}
                  >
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
                  <h2
                    className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
                    style={{ color: palette.textHex }}
                  >
                    Certifications
                  </h2>
                  <div className="space-y-1 text-[10.8px]">
                    {validCertifications.map((cert) => {
                      const meta = formatCertificationMeta(cert);
                      return (
                        <div key={cert.id}>
                          <span className="font-semibold text-slate-900">
                            {cert.name}
                          </span>
                          {meta && (
                            <span className="text-slate-500"> · {meta}</span>
                          )}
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
  );
};
