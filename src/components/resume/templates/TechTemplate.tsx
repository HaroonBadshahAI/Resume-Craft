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
 * Template 7: Tech Minimal / LaTeX Awesome-CV Inspired
 */
export const TechTemplate: React.FC<TemplateProps> = ({ data }) => {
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
    'email',
    'phone',
    'linkedin',
    'website',
    'custom',
  ]);

  let sectionCounter = 0;
  const nextSectionPrefix = () => {
    sectionCounter += 1;
    return `${String(sectionCounter).padStart(2, '0')} //`;
  };

  const summaryPrefix = summary.trim() ? nextSectionPrefix() : null;
  const skillsPrefix = validSkills.length > 0 ? nextSectionPrefix() : null;

  const sectionElements = orderedSectionIds
    .map((secId: ReorderableSectionId) => {
      if (secId === 'experience' && validExperience.length > 0) {
        const prefix = nextSectionPrefix();
        return (
          <section key="experience">
            <div data-pdf-block className="flex items-center gap-2 mb-2.5">
              <span
                className="font-mono text-[10.5px] font-bold"
                style={{ color: palette.textHex }}
              >
                {prefix}
              </span>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                Engineering & Work Experience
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
                    className="pl-3.5 border-l-2"
                    style={{ borderColor: palette.hex }}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div>
                        <h3 className="text-[13px] font-bold text-slate-950 inline">
                          {exp.jobTitle || 'Role Title'}
                        </h3>
                        {exp.company && (
                          <span
                            className="text-[12px] font-semibold ml-1.5"
                            style={{ color: palette.textHex }}
                          >
                            @ {exp.company}
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[10.5px] text-slate-500 shrink-0">
                        {dateStr}
                        {exp.location ? ` | ${exp.location}` : ''}
                      </div>
                    </div>

                    <ResumeBulletList
                      bullets={bullets}
                      variant="chevron"
                      markerColor={palette.textHex}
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

      if (secId === 'projects' && validProjects.length > 0) {
        const prefix = nextSectionPrefix();
        return (
          <section key="projects">
            <div data-pdf-block className="flex items-center gap-2 mb-2.5">
              <span
                className="font-mono text-[10.5px] font-bold"
                style={{ color: palette.textHex }}
              >
                {prefix}
              </span>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                Systems & Open-Source Projects
              </h2>
              <div className="flex-1 h-[1px] bg-slate-200" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {validProjects.map((proj) => (
                <div
                  key={proj.id}
                  data-pdf-block
                  className="p-3 rounded-md border border-slate-200 bg-slate-50/60"
                >
                  <div className="flex items-baseline justify-between gap-2 min-w-0">
                    <h3 className="text-[12px] font-bold text-slate-900 min-w-0 break-words">
                      {proj.title}
                    </h3>
                    {proj.url.trim() && (
                      <span
                        className="font-mono text-[10px] truncate max-w-[140px] shrink-0"
                        style={{ color: palette.textHex }}
                      >
                        {proj.url}
                      </span>
                    )}
                  </div>
                  {proj.technologies.trim() && (
                    <div className="font-mono text-[10px] text-slate-500 mt-0.5">
                      [{proj.technologies}]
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

      if (secId === 'education' && validEducation.length > 0) {
        const prefix = nextSectionPrefix();
        return (
          <section key="education">
            <div data-pdf-block className="flex items-center gap-2 mb-2">
              <span
                className="font-mono text-[10.5px] font-bold"
                style={{ color: palette.textHex }}
              >
                {prefix}
              </span>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                Education
              </h2>
              <div className="flex-1 h-[1px] bg-slate-200" />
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
                    className="pl-3.5 border-l-2"
                    style={{ borderColor: palette.borderHex }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[12px] font-bold text-slate-900">
                        {edu.degree}
                      </h3>
                      {dateStr && (
                        <span className="font-mono text-[10px] text-slate-500 shrink-0">
                          {dateStr}
                        </span>
                      )}
                    </div>
                    <div
                      className="text-[11px] font-medium"
                      style={{ color: palette.textHex }}
                    >
                      {edu.institution}
                      {edu.location ? ` · ${edu.location}` : ''}
                    </div>
                    {edu.description.trim() && (
                      <p className="text-[10.5px] text-slate-600 mt-0.5">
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

      return null;
    })
    .filter(Boolean);

  const certsPrefix =
    validCertifications.length > 0 || validLanguages.length > 0
      ? nextSectionPrefix()
      : null;

  return (
    <div className="w-full min-h-[1123px] bg-white text-slate-900 px-10 py-9 font-sans">
      {/* Top Technical Header */}
      <header
        data-pdf-block
        className="pb-5 mb-5 border-b-2 flex items-start justify-between gap-6"
        style={{ borderColor: '#0F172A' }}
      >
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2.5">
            <span
              className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase tracking-wider"
              style={{
                backgroundColor: palette.hex,
                color: palette.onAccentText,
              }}
            >
              CV // SPEC
            </span>
            {personal.location && (
              <span className="font-mono text-[11px] text-slate-500">
                {personal.location}
              </span>
            )}
          </div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-slate-950 leading-none">
            {personal.fullName || 'Your Full Name'}
          </h1>
          {personal.jobTitle.trim() && (
            <p
              className="font-mono text-[13px] font-semibold"
              style={{ color: palette.textHex }}
            >
              {personal.jobTitle}
            </p>
          )}

          <ContactInlineList
            items={contactItems}
            showIconsFor="links"
            className="pt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10.5px] text-slate-600"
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

      <div className="space-y-5">
        {summaryPrefix && (
          <section data-pdf-block>
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className="font-mono text-[10.5px] font-bold"
                style={{ color: palette.textHex }}
              >
                {summaryPrefix}
              </span>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                Architecture & Profile
              </h2>
              <div className="flex-1 h-[1px] bg-slate-200" />
            </div>
            <p className="text-[11.3px] leading-[1.58] text-slate-700 whitespace-pre-line">
              {summary}
            </p>
          </section>
        )}

        {skillsPrefix && (
          <section data-pdf-block>
            <div className="flex items-center gap-2 mb-2">
              <span
                className="font-mono text-[10.5px] font-bold"
                style={{ color: palette.textHex }}
              >
                {skillsPrefix}
              </span>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                Technical Stack & Core Competencies
              </h2>
              <div className="flex-1 h-[1px] bg-slate-200" />
            </div>
            <div
              className="p-3 rounded-md border flex flex-wrap gap-1.5"
              style={{
                backgroundColor: palette.lightBg,
                borderColor: palette.borderHex,
              }}
            >
              {validSkills.map((skill) => (
                <span
                  key={skill}
                  className="font-mono text-[10.5px] font-medium px-2 py-0.5 rounded-xs bg-white text-slate-800 border"
                  style={{ borderColor: palette.borderHex }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Ordered Sections */}
        {sectionElements}

        {/* Certs & Languages */}
        {certsPrefix && (
          <section data-pdf-block>
            <div className="flex items-center gap-2 mb-2">
              <span
                className="font-mono text-[10.5px] font-bold"
                style={{ color: palette.textHex }}
              >
                {certsPrefix}
              </span>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-900">
                Certs & Languages
              </h2>
              <div className="flex-1 h-[1px] bg-slate-200" />
            </div>
            <div className="grid grid-cols-12 gap-6 text-[11px]">
              {validCertifications.length > 0 && (
                <div
                  className={
                    validLanguages.length > 0
                      ? 'col-span-7 space-y-2'
                      : 'col-span-12 space-y-2'
                  }
                >
                  {validCertifications.map((cert) => {
                    const meta = formatCertificationMeta(cert);
                    return (
                      <div key={cert.id}>
                        <div className="font-bold text-slate-900">
                          {cert.name}
                        </div>
                        {meta && (
                          <div className="font-mono text-[10px] text-slate-500">
                            {meta}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {validLanguages.length > 0 && (
                <div
                  className={
                    validCertifications.length > 0
                      ? 'col-span-5 flex flex-wrap items-start gap-2'
                      : 'col-span-12 flex flex-wrap gap-2'
                  }
                >
                  {validLanguages.map((l) => (
                    <span
                      key={l.id}
                      className="font-mono text-[10px] px-2 py-0.5 rounded-xs bg-slate-100 text-slate-700"
                    >
                      {l.name}: {l.proficiency}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
