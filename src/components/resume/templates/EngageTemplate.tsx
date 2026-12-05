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
 * Template 19: Engage Ribbon (Single-Column ATS with Soft Tinted Section Strips & Corner Contours)
 */
export const EngageTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  const SectionRibbon = ({ title }: { title: string }) => (
    <div
      data-pdf-block
      className="px-3.5 py-1.5 rounded-md mb-2.5"
      style={{ backgroundColor: palette.lightBg }}
    >
      <h2
        className="text-[12px] font-bold tracking-tight"
        style={{ color: palette.secondaryHex }}
      >
        {title}
      </h2>
    </div>
  );

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience">
          <SectionRibbon title="Experience" />
          <div className="space-y-3.5 px-1">
            {validExperience.map((exp) => {
              const dateStr = formatDateRange(
                exp.startDate,
                exp.endDate,
                exp.isCurrent
              );
              const bullets = getExperienceBullets(exp);
              return (
                <div key={exp.id} data-pdf-block className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-slate-950">
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                    {dateStr && (
                      <span className="text-[10.5px] font-medium text-slate-500 shrink-0 tabular-nums">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  {(exp.company || exp.location) && (
                    <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
                      <span
                        className="font-semibold"
                        style={{ color: palette.textHex }}
                      >
                        {exp.company}
                      </span>
                      {exp.location && (
                        <span className="text-[10.5px] text-slate-500">
                          {exp.location}
                        </span>
                      )}
                    </div>
                  )}
                  <ResumeBulletList
                    bullets={bullets}
                    variant="dot"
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
        <section key="education">
          <SectionRibbon title="Education" />
          <div className="space-y-2.5 px-1">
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
        <section key="projects">
          <SectionRibbon title="Projects" />
          <div className="space-y-2.5 px-1">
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
    <div className="relative w-full min-h-[1123px] bg-white text-slate-900 font-sans px-10 py-9 space-y-5 overflow-hidden">
      {/* Subtle Top-Right Decorative Contour Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 160"
        className="pointer-events-none absolute top-0 right-0 w-64 h-40 opacity-[0.14]"
        fill="none"
      >
        <path
          d="M260 10C190 15 130 55 80 120M260 35C180 42 130 82 95 155M260 60C195 70 150 105 125 160"
          stroke={palette.hex}
          strokeWidth="1.5"
        />
      </svg>

      {/* Top Header */}
      <header
        data-pdf-block
        className="relative flex items-center gap-5 pb-2"
      >
        {hasVisiblePhoto && (
          <ProfilePortrait
            personal={personal}
            photoSettings={photoSettings}
            sizePx={84}
            borderColor={palette.borderHex}
          />
        )}

        <div className="flex-1 min-w-0 space-y-1.5">
          <div>
            <h1 className="text-[28px] font-extrabold tracking-tight text-slate-950 leading-tight">
              {personal.fullName || 'Your Full Name'}
            </h1>
            {personal.jobTitle.trim() && (
              <p
                className="text-[13.5px] font-semibold"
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
      </header>

      {summary.trim() && (
        <section>
          <SectionRibbon title="Summary" />
          <p
            data-pdf-block
            className="px-1 text-[11.4px] leading-[1.6] text-slate-700 whitespace-pre-line"
          >
            {summary}
          </p>
        </section>
      )}

      {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

      {validSkills.length > 0 && (
        <section>
          <SectionRibbon title="Skills" />
          <div
            data-pdf-block
            className="grid grid-cols-3 gap-x-4 gap-y-1.5 px-1"
          >
            {validSkills.map((skill) => (
              <div
                key={skill}
                className="flex items-center gap-2 text-[11.2px] text-slate-800"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: palette.hex }}
                />
                <span className="truncate font-medium">{skill}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {(validLanguages.length > 0 || validCertifications.length > 0) && (
        <section data-pdf-block className="grid grid-cols-2 gap-6">
          {validLanguages.length > 0 && (
            <div>
              <SectionRibbon title="Languages" />
              <div className="space-y-1 px-1 text-[11px]">
                {validLanguages.map((lang) => (
                  <div key={lang.id} className="flex justify-between">
                    <span className="font-semibold text-slate-900">
                      {lang.name}
                    </span>
                    <span className="text-slate-500">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {validCertifications.length > 0 && (
            <div>
              <SectionRibbon title="Certifications" />
              <div className="space-y-1 px-1 text-[11px]">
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
        </section>
      )}
    </div>
  );
};
