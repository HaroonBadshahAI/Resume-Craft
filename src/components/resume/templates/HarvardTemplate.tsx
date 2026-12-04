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

/**
 * Template 6: Harvard Ivy (Professional / Academic / Finance & Consulting Standard)
 */
export const HarvardTemplate: React.FC<TemplateProps> = ({ data }) => {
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
  } = prepareTemplateData(data, [
    'location',
    'phone',
    'email',
    'linkedin',
    'website',
    'custom',
  ]);

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience">
          <h2
            data-pdf-block
            className="font-serif text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2.5 border-b"
            style={{ color: palette.textHex, borderColor: '#cbd5e1' }}
          >
            Professional Experience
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
                <div key={exp.id} data-pdf-block>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[12.5px] font-bold text-slate-950">
                      {exp.company || 'Organization'}
                    </span>
                    {exp.location && (
                      <span className="text-[11px] font-medium text-slate-700 shrink-0">
                        {exp.location}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline justify-between gap-4 mt-0.5">
                    <h3
                      className="text-[11.5px] font-semibold italic"
                      style={{ color: palette.secondaryHex }}
                    >
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                    {dateStr && (
                      <span className="text-[11px] text-slate-600 shrink-0">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  <ResumeBulletList
                    bullets={bullets}
                    variant="disc"
                    listClassName="mt-1.5 space-y-1 pl-4"
                    itemClassName="text-[11.2px] leading-[1.52] text-slate-800 pl-0.5"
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
        <section key="education">
          <h2
            data-pdf-block
            className="font-serif text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2.5 border-b"
            style={{ color: palette.textHex, borderColor: '#cbd5e1' }}
          >
            Education
          </h2>
          <div className="space-y-3">
            {validEducation.map((edu) => {
              const dateStr = formatDateRange(
                edu.startDate,
                edu.endDate,
                false
              );
              return (
                <div key={edu.id} data-pdf-block>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[12px] font-bold text-slate-950">
                      {edu.institution || 'University / Institution'}
                    </span>
                    {edu.location && (
                      <span className="text-[11px] font-medium text-slate-700 shrink-0">
                        {edu.location}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline justify-between gap-4 mt-0.5">
                    <span className="text-[11.5px] italic text-slate-800">
                      {edu.degree}
                    </span>
                    {dateStr && (
                      <span className="text-[11px] text-slate-600 shrink-0">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  {edu.description.trim() && (
                    <p className="mt-1 text-[11px] text-slate-700 leading-relaxed">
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
        <section key="projects">
          <h2
            data-pdf-block
            className="font-serif text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2.5 border-b"
            style={{ color: palette.textHex, borderColor: '#cbd5e1' }}
          >
            Selected Initiatives & Projects
          </h2>
          <div className="space-y-2.5">
            {validProjects.map((proj) => (
              <div key={proj.id} data-pdf-block>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className="text-[11.5px] font-bold text-slate-950 min-w-0 break-words">
                    {proj.title}
                    {proj.technologies.trim() && (
                      <span className="font-normal italic text-slate-600">
                        {' '}
                        — {proj.technologies}
                      </span>
                    )}
                  </h3>
                  {proj.url.trim() && (
                    <span className="text-[10.5px] text-slate-500 min-w-0 break-all">
                      {proj.url}
                    </span>
                  )}
                </div>
                {proj.description.trim() && (
                  <p className="text-[11px] leading-[1.5] text-slate-800 mt-0.5">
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
    <div className="w-full min-h-[1123px] bg-white text-slate-900 px-12 py-10 font-serif">
      {/* Formal Ivy Header */}
      <header
        data-pdf-block
        className="pb-4 mb-5 border-b-2 text-center relative"
        style={{ borderColor: palette.hex }}
      >
        <div className="flex items-center justify-center gap-5">
          {hasVisiblePhoto && (
            <ProfilePortrait
              personal={personal}
              photoSettings={photoSettings}
              sizePx={68}
              borderColor={palette.hex}
            />
          )}
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-slate-950 uppercase">
              {personal.fullName || 'Your Full Name'}
            </h1>
            {personal.jobTitle && (
              <p
                className="text-[12.5px] font-semibold tracking-wide mt-0.5 font-sans"
                style={{ color: palette.textHex }}
              >
                {personal.jobTitle}
              </p>
            )}
            <ContactInlineList
              items={contactItems}
              separator={
                <span className="text-slate-400 select-none">•</span>
              }
              showIconsFor="links"
              className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-slate-700 font-sans"
            />
          </div>
        </div>
      </header>

      <div className="space-y-5 font-sans">
        {/* Executive Summary */}
        {summary.trim() && (
          <section data-pdf-block>
            <h2
              className="font-serif text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b"
              style={{ color: palette.textHex, borderColor: '#cbd5e1' }}
            >
              Executive Summary
            </h2>
            <p className="text-[11.5px] leading-[1.6] text-slate-800 text-justify whitespace-pre-line">
              {summary}
            </p>
          </section>
        )}

        {/* Ordered Main Sections */}
        {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

        {/* Skills, Certifications & Languages */}
        {(validSkills.length > 0 ||
          validLanguages.length > 0 ||
          validCertifications.length > 0) && (
          <section data-pdf-block>
            <h2
              className="font-serif text-[12px] font-bold uppercase tracking-[0.14em] pb-1 mb-2 border-b"
              style={{ color: palette.textHex, borderColor: '#cbd5e1' }}
            >
              Skills, Credentials & Languages
            </h2>
            <div className="space-y-1.5 text-[11.2px] leading-[1.55] text-slate-800">
              {validSkills.length > 0 && (
                <div>
                  <span className="font-bold text-slate-950">
                    Core Competencies:{' '}
                  </span>
                  <span>{validSkills.join(' • ')}</span>
                </div>
              )}
              {validCertifications.length > 0 && (
                <div>
                  <span className="font-bold text-slate-950">
                    Certifications:{' '}
                  </span>
                  <span>
                    {validCertifications
                      .map((c) => {
                        const d = formatMonthYear(c.issueDate);
                        return `${c.name}${c.issuer ? ` (${c.issuer}${d ? `, ${d}` : ''})` : ''}`;
                      })
                      .join(' • ')}
                  </span>
                </div>
              )}
              {validLanguages.length > 0 && (
                <div>
                  <span className="font-bold text-slate-950">Languages: </span>
                  <span>
                    {validLanguages
                      .map((l) => `${l.name} (${l.proficiency})`)
                      .join(' • ')}
                  </span>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
