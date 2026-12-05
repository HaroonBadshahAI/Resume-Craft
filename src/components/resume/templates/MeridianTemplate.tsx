import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange } from '../../../lib/resume/sample-data';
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
 * Template 18: Meridian Corporate (Architectural Dark Slate Header & Clean Single-Column ATS)
 */
export const MeridianTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { personal, summary } = data;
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

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience" className="space-y-3">
          <h2
            data-pdf-block
            className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-300"
          >
            Experience
          </h2>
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
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[13.5px] font-bold text-slate-950">
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                    {dateStr && (
                      <span className="text-[10.5px] font-medium text-slate-500 shrink-0 tabular-nums">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  {(exp.company || exp.location) && (
                    <div
                      className="text-[11.8px] font-semibold"
                      style={{ color: palette.textHex }}
                    >
                      {[exp.company, exp.location].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  <ResumeBulletList
                    bullets={bullets}
                    variant="disc"
                    listClassName="mt-1.5 space-y-1"
                    itemClassName="text-[11.4px] leading-[1.55] text-slate-700"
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
          <h2
            data-pdf-block
            className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-300"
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
                  <div className="flex items-baseline justify-between gap-3">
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
        <section key="projects" className="space-y-2.5">
          <h2
            data-pdf-block
            className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-300"
          >
            Selected Initiatives &amp; Projects
          </h2>
          <div className="space-y-2.5">
            {validProjects.map((proj) => (
              <div key={proj.id} data-pdf-block className="space-y-0.5">
                <div className="flex items-baseline justify-between gap-2 min-w-0">
                  <h3 className="text-[12.5px] font-bold text-slate-950 min-w-0 break-words">
                    {proj.title}
                  </h3>
                  {proj.url.trim() && (
                    <span
                      className="text-[10.5px] font-medium break-all"
                      style={{ color: palette.textHex }}
                    >
                      {proj.url}
                    </span>
                  )}
                </div>
                {proj.technologies.trim() && (
                  <div className="text-[10.5px] font-mono text-slate-500">
                    {proj.technologies}
                  </div>
                )}
                {proj.description.trim() && (
                  <p className="text-[11.2px] text-slate-700 leading-relaxed">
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
    <div className="w-full min-h-[1123px] bg-white text-slate-900 font-sans flex flex-col">
      {/* Dark Architectural Masthead */}
      <header
        data-pdf-block
        className="px-11 py-7 text-white border-b-4"
        style={{
          backgroundColor: '#181E29',
          borderBottomColor: palette.hex,
        }}
      >
        <h1 className="text-[29px] font-bold tracking-tight leading-tight text-white">
          {personal.fullName || 'Your Full Name'}
        </h1>
        {personal.jobTitle.trim() && (
          <p
            className="text-[13.5px] font-semibold mt-0.5"
            style={{ color: palette.borderHex }}
          >
            {personal.jobTitle}
          </p>
        )}
        <ContactInlineList
          items={contactItems}
          showIconsFor="all"
          iconClassName="w-3 h-3 shrink-0 text-slate-300"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.8px] text-slate-200 mt-3"
        />
      </header>

      {/* Clean Single-Column Body */}
      <div className="px-11 py-8 space-y-5 flex-1">
        {summary.trim() && (
          <section data-pdf-block className="space-y-1.5">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-300">
              Executive Summary
            </h2>
            <p className="text-[11.5px] leading-[1.6] text-slate-700 whitespace-pre-line">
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
            className="pt-2 border-t border-slate-300 grid grid-cols-12 gap-6"
          >
            {validSkills.length > 0 && (
              <div
                className={
                  validLanguages.length > 0 || validCertifications.length > 0
                    ? 'col-span-7 space-y-1.5'
                    : 'col-span-12 space-y-1.5'
                }
              >
                <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                  Core Competencies
                </h2>
                <p className="text-[11.2px] leading-[1.6] text-slate-700">
                  {validSkills.join(' · ')}
                </p>
              </div>
            )}

            {(validLanguages.length > 0 || validCertifications.length > 0) && (
              <div
                className={
                  validSkills.length > 0
                    ? 'col-span-5 space-y-3'
                    : 'col-span-12 space-y-3'
                }
              >
                {validCertifications.length > 0 && (
                  <div className="space-y-1">
                    <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                      Credentials
                    </h2>
                    {validCertifications.map((cert) => {
                      const meta = formatCertificationMeta(cert);
                      return (
                        <div key={cert.id} className="text-[10.8px] text-slate-700">
                          <span className="font-semibold text-slate-950">
                            {cert.name}
                          </span>
                          {meta ? ` · ${meta}` : ''}
                        </div>
                      );
                    })}
                  </div>
                )}

                {validLanguages.length > 0 && (
                  <div className="space-y-1">
                    <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                      Languages
                    </h2>
                    <p className="text-[10.8px] text-slate-700">
                      {validLanguages
                        .map((l) => `${l.name} (${l.proficiency})`)
                        .join(' · ')}
                    </p>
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
