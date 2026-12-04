import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange } from '../../../lib/resume/sample-data';
import { mixHexColors } from '../../../lib/resume/color-utils';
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

export const ExecutiveTemplate: React.FC<TemplateProps> = ({ data }) => {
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
  } = prepareTemplateData(data, [
    'location',
    'phone',
    'email',
    'linkedin',
    'website',
    'custom',
  ]);

  // Executive header harmonizes deep tonal surface (`sidebarBg`) with bright accent highlights
  const bannerBg = palette.sidebarBg;
  const bannerHighlight = mixHexColors(palette.hex, '#FFFFFF', 0.45);
  const sectionRuleColor = palette.borderHex;

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience" className="space-y-4">
          <div className="flex items-center gap-3" data-pdf-block>
            <h2
              className="text-[13px] font-bold uppercase tracking-[0.16em]"
              style={{ color: palette.textHex }}
            >
              Professional Experience
            </h2>
            <div
              className="flex-1 h-[1px]"
              style={{ backgroundColor: sectionRuleColor }}
            />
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
                <div key={exp.id} className="space-y-1.5" data-pdf-block>
                  <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-1">
                    <div>
                      <span className="text-[14px] font-bold text-slate-900">
                        {exp.jobTitle || 'Role Title'}
                      </span>
                      {exp.company && (
                        <span
                          className="text-[13px] font-semibold"
                          style={{ color: palette.textHex }}
                        >
                          {' '}
                          | {exp.company}
                        </span>
                      )}
                      {exp.location && (
                        <span className="text-[12px] text-slate-500">
                          {' '}
                          · {exp.location}
                        </span>
                      )}
                    </div>
                    {dateRange && (
                      <span className="text-[11.5px] font-bold text-slate-700 shrink-0 tabular-nums">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  <ResumeBulletList
                    bullets={bullets}
                    variant="disc"
                    listClassName="space-y-1 pl-5"
                    itemClassName="text-[12px] leading-[1.6] text-slate-700"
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
          <div className="flex items-center gap-3" data-pdf-block>
            <h2
              className="text-[13px] font-bold uppercase tracking-[0.16em]"
              style={{ color: palette.textHex }}
            >
              Education
            </h2>
            <div
              className="flex-1 h-[1px]"
              style={{ backgroundColor: sectionRuleColor }}
            />
          </div>

          <div className="space-y-2.5">
            {validEducation.map((edu) => {
              const dateRange = formatDateRange(
                edu.startDate,
                edu.endDate,
                false
              );
              return (
                <div key={edu.id} className="space-y-0.5" data-pdf-block>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-[13.5px] font-bold text-slate-900">
                      {edu.degree || 'Degree'}
                    </h3>
                    {dateRange && (
                      <span className="text-[11.5px] font-semibold text-slate-600 tabular-nums shrink-0">
                        {dateRange}
                      </span>
                    )}
                  </div>
                  <div
                    className="text-[12px] font-semibold"
                    style={{ color: palette.textHex }}
                  >
                    {[edu.institution, edu.location].filter(Boolean).join(' · ')}
                  </div>
                  {edu.description.trim() && (
                    <p className="text-[12px] text-slate-600 leading-snug">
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
          <div className="flex items-center gap-3" data-pdf-block>
            <h2
              className="text-[13px] font-bold uppercase tracking-[0.16em]"
              style={{ color: palette.textHex }}
            >
              Key Initiatives & Projects
            </h2>
            <div
              className="flex-1 h-[1px]"
              style={{ backgroundColor: sectionRuleColor }}
            />
          </div>

          <div className="space-y-3">
            {validProjects.map((proj) => (
              <div key={proj.id} className="space-y-0.5" data-pdf-block>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <h3 className="text-[13.5px] font-bold text-slate-900 min-w-0 break-words">
                    {proj.title}
                    {proj.technologies.trim() && (
                      <span className="text-[11.5px] font-medium text-slate-500">
                        {' '}
                        ({proj.technologies})
                      </span>
                    )}
                  </h3>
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
    <div className="w-full min-h-[1123px] bg-white text-[#0F172A] flex flex-col font-sans">
      {/* EXECUTIVE HEADER */}
      <header
        className="px-12 py-9 text-white flex items-center justify-between gap-6 border-b-4"
        style={{
          backgroundColor: bannerBg,
          borderColor: palette.hex,
        }}
        data-pdf-block
      >
        <div className="space-y-2 flex-1">
          <h1
            className="text-[32px] font-bold tracking-wide text-white leading-tight"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.jobTitle && (
            <div
              className="text-[13px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: bannerHighlight }}
            >
              {personal.jobTitle}
            </div>
          )}

          <ContactInlineList
            items={contactItems}
            separator={
              <span style={{ color: bannerHighlight }} aria-hidden="true">
                •
              </span>
            }
            showIconsFor="links"
            className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-300"
          />
        </div>

        <ProfilePortrait
          personal={personal}
          photoSettings={photoSettings}
          sizePx={92}
          borderColor={bannerHighlight}
        />
      </header>

      {/* BODY */}
      <div className="px-12 py-8 flex flex-col gap-6 flex-1">
        {/* EXECUTIVE SUMMARY */}
        {summary.trim() && (
          <section data-pdf-block>
            <div className="flex items-center gap-3 mb-2.5">
              <h2
                className="text-[13px] font-bold uppercase tracking-[0.16em]"
                style={{ color: palette.textHex }}
              >
                Executive Profile
              </h2>
              <div
                className="flex-1 h-[1px]"
                style={{ backgroundColor: sectionRuleColor }}
              />
            </div>
            <p className="text-[12.5px] leading-[1.7] text-slate-800 whitespace-pre-line">
              {summary}
            </p>
          </section>
        )}

        {/* CORE COMPETENCIES */}
        {validSkills.length > 0 && (
          <section data-pdf-block>
            <div className="flex items-center gap-3 mb-2.5">
              <h2
                className="text-[13px] font-bold uppercase tracking-[0.16em]"
                style={{ color: palette.textHex }}
              >
                Areas of Expertise
              </h2>
              <div
                className="flex-1 h-[1px]"
                style={{ backgroundColor: sectionRuleColor }}
              />
            </div>
            <div className="grid grid-cols-4 gap-x-4 gap-y-1.5 pt-0.5">
              {validSkills.map((skill) => (
                <div
                  key={skill}
                  className="flex items-center gap-2 text-[12px] font-medium text-slate-800"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: palette.hex }}
                  />
                  <span className="truncate">{skill}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* DYNAMICALLY ORDERED SECTIONS: EXPERIENCE, EDUCATION, PROJECTS */}
        {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

        {/* LANGUAGES & CREDENTIALS */}
        {(validLanguages.length > 0 || validCertifications.length > 0) && (
          <div className="grid grid-cols-12 gap-8 pt-1" data-pdf-block>
            {validLanguages.length > 0 && (
              <div
                className={
                  validCertifications.length > 0
                    ? 'col-span-6 space-y-2'
                    : 'col-span-12 space-y-2'
                }
              >
                <div className="flex items-center gap-2">
                  <h2
                    className="text-[13px] font-bold uppercase tracking-[0.16em]"
                    style={{ color: palette.textHex }}
                  >
                    Languages
                  </h2>
                  <div
                    className="flex-1 h-[1px]"
                    style={{ backgroundColor: sectionRuleColor }}
                  />
                </div>
                <div className="space-y-1 text-[12px]">
                  {validLanguages.map((lang) => (
                    <div
                      key={lang.id}
                      className="flex items-center justify-between"
                    >
                      <span className="font-semibold text-slate-900">
                        {lang.name}
                      </span>
                      <span className="text-slate-600">{lang.proficiency}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {validCertifications.length > 0 && (
              <div
                className={
                  validLanguages.length > 0
                    ? 'col-span-6 space-y-2'
                    : 'col-span-12 space-y-2'
                }
              >
                <div className="flex items-center gap-2">
                  <h2
                    className="text-[13px] font-bold uppercase tracking-[0.16em]"
                    style={{ color: palette.textHex }}
                  >
                    Credentials
                  </h2>
                  <div
                    className="flex-1 h-[1px]"
                    style={{ backgroundColor: sectionRuleColor }}
                  />
                </div>
                <div className="space-y-1.5 text-[12px]">
                  {validCertifications.map((cert) => {
                    const meta = formatCertificationMeta(cert);
                    return (
                      <div key={cert.id}>
                        <div className="font-semibold text-slate-900 leading-snug">
                          {cert.name}
                        </div>
                        {meta && (
                          <div className="text-[11px] text-slate-600">{meta}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
