import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange } from '../../../lib/resume/sample-data';
import { ProfilePortrait } from './ProfilePortrait';
import {
  formatCertificationMeta,
  getExperienceBullets,
  LANGUAGE_PROFICIENCY_PERCENT,
  prepareTemplateData,
} from './shared/template-helpers';
import { ContactStackList, ResumeBulletList } from './shared/TemplatePrimitives';

interface TemplateProps {
  data: ResumeData;
}

/**
 * Template 13: Vanguard Split (Tinted Masthead Banner & Asymmetric 65/35 Grid)
 */
export const VanguardTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  // Main left rail prioritizes Experience and Projects; right rail houses Education, Skills, Languages, Certs
  const leftOrder = orderedSectionIds.filter(
    (id: ReorderableSectionId) => id === 'experience' || id === 'projects'
  );
  const showEducationInMain = orderedSectionIds[0] === 'education';

  const renderExperienceBlock = () =>
    validExperience.length > 0 ? (
      <section key="experience" className="space-y-3">
        <h2
          data-pdf-block
          className="text-[11px] font-extrabold uppercase tracking-[0.16em] pb-1.5 border-b-2"
          style={{
            color: palette.secondaryHex,
            borderColor: palette.hex,
          }}
        >
          Work Experience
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
              <div
                key={exp.id}
                data-pdf-block
                className="pl-3 border-l-2 space-y-1"
                style={{ borderColor: palette.borderHex }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[13px] font-bold text-slate-950">
                    {exp.jobTitle || 'Role Title'}
                  </h3>
                  {dateStr && (
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-xs shrink-0"
                      style={{
                        backgroundColor: palette.lightBg,
                        color: palette.secondaryHex,
                      }}
                    >
                      {dateStr}
                    </span>
                  )}
                </div>

                <div
                  className="text-[11.5px] font-semibold"
                  style={{ color: palette.textHex }}
                >
                  {exp.company}
                  {exp.location ? ` · ${exp.location}` : ''}
                </div>

                <ResumeBulletList
                  bullets={bullets}
                  variant="bar"
                  markerColor={palette.hex}
                  listClassName="mt-1.5 space-y-1"
                  itemClassName="text-[11.2px] leading-[1.52] text-slate-700"
                />
              </div>
            );
          })}
        </div>
      </section>
    ) : null;

  const renderProjectsBlock = () =>
    validProjects.length > 0 ? (
      <section key="projects" className="space-y-2.5">
        <h2
          data-pdf-block
          className="text-[11px] font-extrabold uppercase tracking-[0.16em] pb-1.5 border-b-2"
          style={{
            color: palette.secondaryHex,
            borderColor: palette.hex,
          }}
        >
          Selected Projects
        </h2>

        <div className="space-y-2.5">
          {validProjects.map((proj) => (
            <div
              key={proj.id}
              data-pdf-block
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/40"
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
                <div className="text-[10px] font-mono text-slate-500 mt-0.5">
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
    ) : null;

  const renderEducationBlock = () =>
    validEducation.length > 0 ? (
      <section key="education" className="space-y-2.5" data-pdf-block>
        <h2
          className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] pb-1 border-b"
          style={{
            color: palette.secondaryHex,
            borderColor: palette.borderHex,
          }}
        >
          Education
        </h2>
        <div className="space-y-2.5">
          {validEducation.map((edu) => {
            const dateStr = formatDateRange(edu.startDate, edu.endDate, false);
            return (
              <div key={edu.id} className="space-y-0.5">
                <div className="text-[11.8px] font-bold text-slate-950 leading-snug">
                  {edu.degree}
                </div>
                <div className="text-[11px] font-medium text-slate-700">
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
    ) : null;

  return (
    <div className="w-full min-h-[1123px] bg-white text-slate-900 font-sans">
      {/* Soft-Tinted Full-Width Masthead Banner */}
      <header
        data-pdf-block
        className="px-10 py-7 border-b"
        style={{
          backgroundColor: palette.lightBg,
          borderColor: palette.borderHex,
        }}
      >
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            {hasVisiblePhoto && (
              <ProfilePortrait
                personal={personal}
                photoSettings={photoSettings}
                sizePx={84}
                borderColor={palette.hex}
              />
            )}

            <div className="min-w-0 space-y-1">
              {personal.jobTitle.trim() && (
                <span
                  className="inline-block text-[10px] font-bold uppercase tracking-[0.18em] px-2 py-0.5 rounded-xs"
                  style={{
                    backgroundColor: palette.hex,
                    color: palette.onAccentText,
                  }}
                >
                  {personal.jobTitle}
                </span>
              )}
              <h1 className="text-[30px] font-extrabold tracking-tight text-slate-950 leading-[1.08]">
                {personal.fullName || 'Your Full Name'}
              </h1>
            </div>
          </div>

          {contactItems.length > 0 && (
            <div
              className="w-[235px] shrink-0 pl-4 border-l"
              style={{ borderColor: palette.borderHex }}
            >
              <ContactStackList
                items={contactItems}
                rowClassName="flex items-center gap-2"
                iconClassName="w-3 h-3 shrink-0"
                iconStyle={{ color: palette.textHex }}
                className="space-y-1 text-[10.5px] text-slate-700"
              />
            </div>
          )}
        </div>
      </header>

      {/* Asymmetric 65/35 Body */}
      <div className="px-10 py-7 grid grid-cols-12 gap-8 items-start">
        <main className="col-span-8 space-y-5">
          {summary.trim() && (
            <section data-pdf-block className="space-y-1.5">
              <h2
                className="text-[11px] font-extrabold uppercase tracking-[0.16em] pb-1.5 border-b-2"
                style={{
                  color: palette.secondaryHex,
                  borderColor: palette.hex,
                }}
              >
                Summary
              </h2>
              <p className="text-[11.5px] leading-[1.6] text-slate-700 whitespace-pre-line">
                {summary}
              </p>
            </section>
          )}

          {showEducationInMain && renderEducationBlock()}
          {leftOrder.map((secId) =>
            secId === 'experience' ? renderExperienceBlock() : renderProjectsBlock()
          )}
        </main>

        <aside className="col-span-4 space-y-5">
          {!showEducationInMain && renderEducationBlock()}

          {validSkills.length > 0 && (
            <section data-pdf-block className="space-y-2.5">
              <h2
                className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] pb-1 border-b"
                style={{
                  color: palette.secondaryHex,
                  borderColor: palette.borderHex,
                }}
              >
                Core Competencies
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {validSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10.5px] font-medium px-2 py-0.5 rounded-sm bg-slate-50 text-slate-800 border"
                    style={{ borderColor: palette.borderHex }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {validLanguages.length > 0 && (
            <section data-pdf-block className="space-y-2.5">
              <h2
                className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] pb-1 border-b"
                style={{
                  color: palette.secondaryHex,
                  borderColor: palette.borderHex,
                }}
              >
                Languages
              </h2>
              <div className="space-y-2">
                {validLanguages.map((lang) => {
                  const pct = LANGUAGE_PROFICIENCY_PERCENT[lang.proficiency] || 70;
                  const dots = Math.max(1, Math.round((pct / 100) * 5));
                  return (
                    <div key={lang.id} className="flex items-center justify-between gap-2 text-[11px]">
                      <div>
                        <span className="font-semibold text-slate-900">{lang.name}</span>
                        <span className="text-[10px] text-slate-500 ml-1.5">
                          ({lang.proficiency})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((step) => (
                          <span
                            key={step}
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor:
                                step <= dots ? palette.hex : '#E2E8F0',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {validCertifications.length > 0 && (
            <section data-pdf-block className="space-y-2">
              <h2
                className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] pb-1 border-b"
                style={{
                  color: palette.secondaryHex,
                  borderColor: palette.borderHex,
                }}
              >
                Certifications
              </h2>
              <div className="space-y-2">
                {validCertifications.map((cert) => {
                  const meta = formatCertificationMeta(cert);
                  return (
                    <div key={cert.id} className="text-[11px]">
                      <div className="font-bold text-slate-900 leading-snug">
                        {cert.name}
                      </div>
                      {meta && (
                        <div className="text-[10px] text-slate-500">{meta}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};
