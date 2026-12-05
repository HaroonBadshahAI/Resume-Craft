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
 * Template 12: Berlin Chronology (Dedicated Left Date-Rail & Milestone Spine)
 */
export const BerlinTemplate: React.FC<TemplateProps> = ({ data }) => {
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
        <section key="experience" className="space-y-3">
          <div data-pdf-block className="flex items-center gap-3">
            <h2
              className="text-[11px] font-extrabold uppercase tracking-[0.18em]"
              style={{ color: palette.textHex }}
            >
              Career Chronology
            </h2>
            <div className="flex-1 h-[1px] bg-slate-200" />
          </div>

          <div className="space-y-4">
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
                  className="grid grid-cols-12 gap-4 items-start"
                >
                  {/* Dedicated Left Chronological Date & City Gutter */}
                  <div className="col-span-3 pt-0.5 pr-2 text-right space-y-0.5">
                    {dateStr && (
                      <div className="font-mono text-[10.5px] font-semibold text-slate-900 tabular-nums">
                        {dateStr}
                      </div>
                    )}
                    {exp.location && (
                      <div className="text-[10.5px] text-slate-500 leading-snug">
                        {exp.location}
                      </div>
                    )}
                  </div>

                  {/* Timeline Spine + Content Body */}
                  <div
                    className="col-span-9 pl-4 border-l-2 relative space-y-1"
                    style={{ borderColor: palette.borderHex }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full absolute -left-[6px] top-1 border-2 border-white"
                      style={{ backgroundColor: palette.hex }}
                    />
                    <h3 className="text-[13px] font-bold text-slate-950 leading-snug">
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                    {exp.company && (
                      <div
                        className="text-[11.5px] font-semibold"
                        style={{ color: palette.textHex }}
                      >
                        {exp.company}
                      </div>
                    )}
                    <ResumeBulletList
                      bullets={bullets}
                      variant="dot"
                      markerColor={palette.hex}
                      listClassName="mt-1.5 space-y-1"
                      itemClassName="text-[11.3px] leading-[1.52] text-slate-700"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (secId === 'education' && validEducation.length > 0) {
      return (
        <section key="education" className="space-y-3">
          <div data-pdf-block className="flex items-center gap-3">
            <h2
              className="text-[11px] font-extrabold uppercase tracking-[0.18em]"
              style={{ color: palette.textHex }}
            >
              Education
            </h2>
            <div className="flex-1 h-[1px] bg-slate-200" />
          </div>

          <div className="space-y-3">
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
                  className="grid grid-cols-12 gap-4 items-start"
                >
                  <div className="col-span-3 pt-0.5 pr-2 text-right space-y-0.5">
                    {dateStr && (
                      <div className="font-mono text-[10.5px] font-semibold text-slate-800 tabular-nums">
                        {dateStr}
                      </div>
                    )}
                    {edu.location && (
                      <div className="text-[10.5px] text-slate-500">
                        {edu.location}
                      </div>
                    )}
                  </div>

                  <div
                    className="col-span-9 pl-4 border-l-2 relative"
                    style={{ borderColor: palette.borderHex }}
                  >
                    <span
                      className="w-2 h-2 rounded-full absolute -left-[5px] top-1.5"
                      style={{ backgroundColor: palette.hex }}
                    />
                    <h3 className="text-[12.5px] font-bold text-slate-950">
                      {edu.degree}
                    </h3>
                    <div className="text-[11.5px] font-medium text-slate-700">
                      {edu.institution}
                    </div>
                    {edu.description.trim() && (
                      <p className="text-[11px] text-slate-600 mt-1">
                        {edu.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    if (secId === 'projects' && validProjects.length > 0) {
      return (
        <section key="projects" className="space-y-3">
          <div data-pdf-block className="flex items-center gap-3">
            <h2
              className="text-[11px] font-extrabold uppercase tracking-[0.18em]"
              style={{ color: palette.textHex }}
            >
              Projects &amp; Deliverables
            </h2>
            <div className="flex-1 h-[1px] bg-slate-200" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {validProjects.map((proj) => (
              <div
                key={proj.id}
                data-pdf-block
                className="p-3 rounded-md border border-slate-200"
              >
                <div className="flex items-baseline justify-between gap-2 min-w-0">
                  <h3 className="text-[12px] font-bold text-slate-950 min-w-0 break-words">
                    {proj.title}
                  </h3>
                  {proj.url.trim() && (
                    <span
                      className="font-mono text-[10px] break-all"
                      style={{ color: palette.textHex }}
                    >
                      {proj.url}
                    </span>
                  )}
                </div>
                {proj.technologies.trim() && (
                  <div className="font-mono text-[10px] text-slate-500 mt-0.5">
                    {proj.technologies}
                  </div>
                )}
                {proj.description.trim() && (
                  <p className="text-[11px] leading-[1.48] text-slate-700 mt-1">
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
    <div className="w-full min-h-[1123px] bg-white text-slate-900 px-10 py-9 font-sans">
      {/* Precision Identity Masthead */}
      <header
        data-pdf-block
        className="pb-5 mb-5 border-b-2 flex items-start justify-between gap-6"
        style={{ borderColor: palette.hex }}
      >
        <div className="flex-1 space-y-2">
          <div>
            <h1 className="text-[30px] font-extrabold tracking-tight text-slate-950 leading-none">
              {personal.fullName || 'Your Full Name'}
            </h1>
            {personal.jobTitle.trim() && (
              <p
                className="text-[13.5px] font-semibold mt-1.5"
                style={{ color: palette.textHex }}
              >
                {personal.jobTitle}
              </p>
            )}
          </div>

          <ContactInlineList
            items={contactItems}
            showIconsFor="all"
            iconClassName="w-3 h-3 shrink-0"
            className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.8px] text-slate-600"
          />
        </div>

        {hasVisiblePhoto && (
          <ProfilePortrait
            personal={personal}
            photoSettings={photoSettings}
            sizePx={76}
            borderColor={palette.hex}
          />
        )}
      </header>

      <div className="space-y-5">
        {summary.trim() && (
          <section data-pdf-block className="grid grid-cols-12 gap-4 items-start">
            <div className="col-span-3 pr-2 text-right">
              <h2
                className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] pt-0.5"
                style={{ color: palette.textHex }}
              >
                Profile
              </h2>
            </div>
            <div className="col-span-9 pl-4 border-l-2 border-slate-200">
              <p className="text-[11.5px] leading-[1.6] text-slate-700 whitespace-pre-line">
                {summary}
              </p>
            </div>
          </section>
        )}

        {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

        {(validSkills.length > 0 ||
          validLanguages.length > 0 ||
          validCertifications.length > 0) && (
          <section
            data-pdf-block
            className="pt-4 border-t border-slate-200 grid grid-cols-12 gap-6"
          >
            {validSkills.length > 0 && (
              <div
                className={
                  validLanguages.length > 0 || validCertifications.length > 0
                    ? 'col-span-7 space-y-2'
                    : 'col-span-12 space-y-2'
                }
              >
                <h2
                  className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]"
                  style={{ color: palette.textHex }}
                >
                  Skills &amp; Capabilities
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {validSkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-[10.5px] font-medium px-2.5 py-0.5 rounded-sm border"
                      style={{
                        backgroundColor: palette.lightBg,
                        borderColor: palette.borderHex,
                        color: '#0F172A',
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
                className={
                  validSkills.length > 0 ? 'col-span-5 space-y-3' : 'col-span-12 space-y-3'
                }
              >
                {validLanguages.length > 0 && (
                  <div className="space-y-1">
                    <h2
                      className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]"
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
                      className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]"
                      style={{ color: palette.textHex }}
                    >
                      Certifications
                    </h2>
                    <div className="space-y-1 text-[10.8px]">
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
