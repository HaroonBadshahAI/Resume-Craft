import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange, formatMonthYear } from '../../../lib/resume/sample-data';
import { ProfilePortrait } from './ProfilePortrait';
import {
  getExperienceBullets,
  prepareTemplateData,
} from './shared/template-helpers';
import { ContactInlineList, ResumeBulletList } from './shared/TemplatePrimitives';

interface TemplateProps {
  data: ResumeData;
}

export const MinimalTemplate: React.FC<TemplateProps> = ({ data }) => {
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
  } = prepareTemplateData(data);

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience" className="space-y-4">
          <h2
            className="text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: palette.textHex }}
            data-pdf-block
          >
            Experience
          </h2>
          <div className="space-y-4">
            {validExperience.map((exp) => {
              const dateRange = formatDateRange(
                exp.startDate,
                exp.endDate,
                exp.isCurrent
              );
              const bullets = getExperienceBullets(exp);
              return (
                <div key={exp.id} className="space-y-1" data-pdf-block>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="text-[13.5px] font-bold text-slate-900">
                      {exp.jobTitle || 'Role Title'}
                      {exp.company && (
                        <span className="font-medium text-slate-700">
                          {' '}
                          · {exp.company}
                        </span>
                      )}
                      {exp.location && (
                        <span className="font-normal text-slate-500">
                          {' '}
                          ({exp.location})
                        </span>
                      )}
                    </div>
                    {dateRange && (
                      <span className="text-[11.5px] text-slate-500 shrink-0 tabular-nums">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  <ResumeBulletList
                    bullets={bullets}
                    variant="disc"
                    listClassName="space-y-1"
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
        <section key="education" className="space-y-3">
          <h2
            className="text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: palette.textHex }}
            data-pdf-block
          >
            Education
          </h2>
          <div className="space-y-3">
            {validEducation.map((edu) => {
              const dateRange = formatDateRange(
                edu.startDate,
                edu.endDate,
                false
              );
              return (
                <div key={edu.id} className="space-y-0.5" data-pdf-block>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="text-[13px] font-bold text-slate-900">
                      {edu.degree || 'Degree'}
                      {edu.institution && (
                        <span className="font-normal text-slate-700">
                          {' '}
                          · {edu.institution}
                        </span>
                      )}
                      {edu.location && (
                        <span className="font-normal text-slate-500">
                          {' '}
                          ({edu.location})
                        </span>
                      )}
                    </div>
                    {dateRange && (
                      <span className="text-[11.5px] text-slate-500 shrink-0 tabular-nums">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  {edu.description.trim() && (
                    <p className="text-[12px] text-slate-600 leading-[1.5]">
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
            className="text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: palette.textHex }}
            data-pdf-block
          >
            Projects
          </h2>
          <div className="space-y-2.5">
            {validProjects.map((proj) => (
              <div key={proj.id} className="space-y-0.5" data-pdf-block>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <div className="text-[13px] font-bold text-slate-900 min-w-0 break-words">
                    {proj.title}
                    {proj.technologies.trim() && (
                      <span className="font-normal text-slate-600">
                        {' '}
                        — {proj.technologies}
                      </span>
                    )}
                  </div>
                  {proj.url.trim() && (
                    <span className="text-[11px] text-slate-500 min-w-0 break-all">
                      {proj.url}
                    </span>
                  )}
                </div>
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
    <div className="w-full min-h-[1123px] bg-white text-[#0F172A] px-12 py-10 flex flex-col gap-5 font-sans">
      {/* HEADER */}
      <header
        className="flex items-start justify-between gap-6 pb-4 border-b border-slate-200"
        data-pdf-block
      >
        <div className="space-y-1">
          <h1 className="text-[26px] font-bold tracking-tight text-slate-900">
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <p
              className="text-[13.5px] font-medium"
              style={{ color: palette.textHex }}
            >
              {personal.jobTitle}
            </p>
          )}
          <ContactInlineList
            items={contactItems}
            separator={<span className="text-slate-300">|</span>}
            showIconsFor="links"
            className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-slate-600"
          />
        </div>

        <ProfilePortrait
          personal={personal}
          photoSettings={photoSettings}
          sizePx={72}
          borderColor="#E2E8F0"
        />
      </header>

      {/* SUMMARY */}
      {summary.trim() && (
        <section data-pdf-block>
          <h2
            className="text-[11px] font-bold uppercase tracking-[0.14em] mb-2"
            style={{ color: palette.textHex }}
          >
            Summary
          </h2>
          <p className="text-[12.5px] leading-[1.65] text-slate-800 whitespace-pre-line">
            {summary}
          </p>
        </section>
      )}

      {/* ORDERED SECTIONS */}
      {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

      {/* SKILLS */}
      {validSkills.length > 0 && (
        <section data-pdf-block>
          <h2
            className="text-[11px] font-bold uppercase tracking-[0.14em] mb-1.5"
            style={{ color: palette.textHex }}
          >
            Skills
          </h2>
          <p className="text-[12px] leading-[1.6] text-slate-800">
            {validSkills.join(', ')}
          </p>
        </section>
      )}

      {/* LANGUAGES & CERTIFICATIONS */}
      {(validLanguages.length > 0 || validCertifications.length > 0) && (
        <div className="grid grid-cols-2 gap-8 pt-1" data-pdf-block>
          {validLanguages.length > 0 && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] mb-1.5"
                style={{ color: palette.textHex }}
              >
                Languages
              </h2>
              <div className="space-y-1 text-[12px] text-slate-800">
                {validLanguages.map((lang) => (
                  <div key={lang.id}>
                    <span className="font-medium">{lang.name}</span> —{' '}
                    <span className="text-slate-600">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {validCertifications.length > 0 && (
            <section>
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.14em] mb-1.5"
                style={{ color: palette.textHex }}
              >
                Certifications
              </h2>
              <div className="space-y-1 text-[12px] text-slate-800">
                {validCertifications.map((cert) => (
                  <div key={cert.id}>
                    <span className="font-medium">{cert.name}</span>
                    {(cert.issuer || cert.issueDate) && (
                      <span className="text-slate-600">
                        {' '}
                        —{' '}
                        {[cert.issuer, formatMonthYear(cert.issueDate)]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
