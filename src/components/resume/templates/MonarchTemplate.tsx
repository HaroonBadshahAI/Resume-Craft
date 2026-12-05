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

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Template 11: Monarch Executive (Boardroom Monogram Letterhead & Competency Matrix)
 */
export const MonarchTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  const initials = getInitials(personal.fullName);

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience" className="space-y-3">
          <div
            data-pdf-block
            className="flex items-center gap-3 pb-1 border-b"
            style={{ borderColor: palette.borderHex }}
          >
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.2em]"
              style={{ color: palette.textHex }}
            >
              Leadership &amp; Professional Experience
            </h2>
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
                <div key={exp.id} data-pdf-block className="space-y-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-bold text-slate-950 inline">
                        {exp.jobTitle || 'Role Title'}
                      </h3>
                      {exp.company && (
                        <span className="text-[12px] font-semibold text-slate-700 ml-2">
                          · {exp.company}
                        </span>
                      )}
                    </div>
                    {dateStr && (
                      <span
                        className="text-[10.5px] font-semibold tabular-nums shrink-0"
                        style={{ color: palette.secondaryHex }}
                      >
                        {dateStr}
                      </span>
                    )}
                  </div>

                  {exp.location && (
                    <div className="text-[11px] font-medium text-slate-500">
                      {exp.location}
                    </div>
                  )}

                  <ResumeBulletList
                    bullets={bullets}
                    variant="square"
                    markerColor={palette.hex}
                    listClassName="mt-1.5 space-y-1"
                    itemClassName="text-[11.5px] leading-[1.54] text-slate-700"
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
        <section key="education" className="space-y-3">
          <div
            data-pdf-block
            className="flex items-center gap-3 pb-1 border-b"
            style={{ borderColor: palette.borderHex }}
          >
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.2em]"
              style={{ color: palette.textHex }}
            >
              Education &amp; Academic Credentials
            </h2>
          </div>

          <div className="space-y-2.5">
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
                  className="flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <h3 className="text-[12.5px] font-bold text-slate-950">
                      {edu.degree}
                    </h3>
                    <div className="text-[11.5px] text-slate-700">
                      {edu.institution}
                      {edu.location ? ` · ${edu.location}` : ''}
                    </div>
                    {edu.description.trim() && (
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {edu.description}
                      </p>
                    )}
                  </div>
                  {dateStr && (
                    <span className="text-[10.5px] font-medium text-slate-500 tabular-nums shrink-0">
                      {dateStr}
                    </span>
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
        <section key="projects" className="space-y-3">
          <div
            data-pdf-block
            className="flex items-center gap-3 pb-1 border-b"
            style={{ borderColor: palette.borderHex }}
          >
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.2em]"
              style={{ color: palette.textHex }}
            >
              Strategic Initiatives &amp; Projects
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {validProjects.map((proj) => (
              <div
                key={proj.id}
                data-pdf-block
                className="p-3 border border-slate-200 rounded-sm bg-slate-50/40"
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
                  <div className="text-[10px] font-semibold text-slate-500 mt-0.5">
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
    <div className="w-full min-h-[1123px] bg-white text-slate-950 px-11 py-10 font-sans">
      {/* Double-Ruled Monogram Letterhead */}
      <header
        data-pdf-block
        className="pb-5 mb-5 border-b-2"
        style={{ borderColor: palette.hex }}
      >
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            {hasVisiblePhoto ? (
              <ProfilePortrait
                personal={personal}
                photoSettings={photoSettings}
                sizePx={72}
                borderColor={palette.hex}
              />
            ) : (
              <div
                className="w-14 h-14 flex items-center justify-center shrink-0 font-serif text-xl font-bold tracking-wider border-2"
                style={{
                  backgroundColor: palette.sidebarBg,
                  color: '#FFFFFF',
                  borderColor: palette.hex,
                }}
              >
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <h1
                className="text-[31px] font-bold tracking-tight text-slate-950 leading-[1.08]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {personal.fullName || 'Your Full Name'}
              </h1>
              {personal.jobTitle.trim() && (
                <p
                  className="text-[13px] font-semibold uppercase tracking-[0.14em] mt-1"
                  style={{ color: palette.textHex }}
                >
                  {personal.jobTitle}
                </p>
              )}
            </div>
          </div>
        </div>

        <ContactInlineList
          items={contactItems}
          separator={<span className="text-slate-300">·</span>}
          showIconsFor="all"
          iconClassName="w-3 h-3 shrink-0 text-slate-500"
          className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-700"
        />
      </header>

      <div className="space-y-5">
        {summary.trim() && (
          <section
            data-pdf-block
            className="px-4 py-3 border-l-4"
            style={{
              backgroundColor: palette.lightBg,
              borderColor: palette.hex,
            }}
          >
            <h2
              className="text-[10px] font-bold uppercase tracking-[0.18em] mb-1"
              style={{ color: palette.secondaryHex }}
            >
              Executive Mandate
            </h2>
            <p className="text-[11.7px] leading-[1.6] text-slate-800 whitespace-pre-line">
              {summary}
            </p>
          </section>
        )}

        {validSkills.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <div
              className="pb-1 border-b"
              style={{ borderColor: palette.borderHex }}
            >
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.2em]"
                style={{ color: palette.textHex }}
              >
                Core Executive Competencies
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-x-5 gap-y-1.5 text-[11px] text-slate-800">
              {validSkills.map((skill) => (
                <div key={skill} className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-1.5 h-1.5 shrink-0"
                    style={{ backgroundColor: palette.hex }}
                  />
                  <span className="truncate font-medium">{skill}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

        {(validCertifications.length > 0 || validLanguages.length > 0) && (
          <section
            data-pdf-block
            className="pt-3 border-t grid grid-cols-12 gap-6"
            style={{ borderColor: palette.borderHex }}
          >
            {validCertifications.length > 0 && (
              <div
                className={
                  validLanguages.length > 0 ? 'col-span-7 space-y-1.5' : 'col-span-12 space-y-1.5'
                }
              >
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: palette.textHex }}
                >
                  Board Certifications &amp; Honors
                </h2>
                <div className="space-y-1 text-[11px]">
                  {validCertifications.map((cert) => {
                    const meta = formatCertificationMeta(cert);
                    return (
                      <div key={cert.id} className="text-slate-800">
                        <span className="font-semibold">{cert.name}</span>
                        {meta ? <span className="text-slate-500"> · {meta}</span> : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {validLanguages.length > 0 && (
              <div
                className={
                  validCertifications.length > 0 ? 'col-span-5 space-y-1.5' : 'col-span-12 space-y-1.5'
                }
              >
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: palette.textHex }}
                >
                  Languages
                </h2>
                <div className="space-y-1 text-[11px]">
                  {validLanguages.map((lang) => (
                    <div key={lang.id} className="flex justify-between gap-2">
                      <span className="font-semibold text-slate-900">{lang.name}</span>
                      <span className="text-slate-500">{lang.proficiency}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
