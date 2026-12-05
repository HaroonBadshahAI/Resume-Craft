import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange } from '../../../lib/resume/sample-data';
import { ProfilePortrait } from './ProfilePortrait';
import {
  formatCertificationMeta,
  getExperienceBullets,
  prepareTemplateData,
} from './shared/template-helpers';
import { ContactStackList, ResumeBulletList } from './shared/TemplatePrimitives';

interface TemplateProps {
  data: ResumeData;
}

/**
 * Template 14: Atelier Editorial (Broadsheet Serif Masthead & Inverted Dossier Card)
 */
export const AtelierTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  const mainOrder = orderedSectionIds.filter(
    (id: ReorderableSectionId) => id === 'experience' || id === 'projects'
  );

  const renderExperience = () =>
    validExperience.length > 0 ? (
      <section key="experience" className="space-y-3.5">
        <div
          data-pdf-block
          className="flex items-center justify-between border-b border-slate-900 pb-1.5"
        >
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-950">
            Selected Experience
          </h2>
          <span
            className="font-mono text-[10px] font-semibold"
            style={{ color: palette.textHex }}
          >
            {String(validExperience.length).padStart(2, '0')} ROLES
          </span>
        </div>

        <div className="space-y-4">
          {validExperience.map((exp, idx) => {
            const dateStr = formatDateRange(
              exp.startDate,
              exp.endDate,
              exp.isCurrent
            );
            const bullets = getExperienceBullets(exp);

            return (
              <div key={exp.id} data-pdf-block className="space-y-1">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span
                      className="font-mono text-[10.5px] font-bold shrink-0"
                      style={{ color: palette.textHex }}
                    >
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="text-[13px] font-bold text-slate-950">
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                  </div>
                  {dateStr && (
                    <span className="font-mono text-[10px] text-slate-500 shrink-0 tabular-nums">
                      {dateStr}
                    </span>
                  )}
                </div>

                <div className="pl-5 text-[11.5px] font-medium text-slate-600">
                  {exp.company}
                  {exp.location ? ` — ${exp.location}` : ''}
                </div>

                <div className="pl-5">
                  <ResumeBulletList
                    bullets={bullets}
                    variant="dot"
                    markerColor={palette.hex}
                    listClassName="mt-1.5 space-y-1"
                    itemClassName="text-[11.2px] leading-[1.54] text-slate-700"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    ) : null;

  const renderProjects = () =>
    validProjects.length > 0 ? (
      <section key="projects" className="space-y-3">
        <div
          data-pdf-block
          className="border-b border-slate-900 pb-1.5"
        >
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-950">
            Featured Works &amp; Case Studies
          </h2>
        </div>

        <div className="space-y-2.5">
          {validProjects.map((proj) => (
            <div
              key={proj.id}
              data-pdf-block
              className="pb-2.5 border-b border-slate-200 last:border-b-0"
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
                <p className="text-[11px] text-slate-700 mt-1 leading-relaxed">
                  {proj.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null;

  return (
    <div className="w-full min-h-[1123px] bg-white text-slate-950 px-10 py-9 font-sans">
      {/* Magazine Broadsheet Masthead + Dark Contact Card */}
      <header
        data-pdf-block
        className="grid grid-cols-12 gap-6 pb-6 border-b-2 border-slate-950 items-stretch"
      >
        <div className="col-span-7 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {hasVisiblePhoto && (
              <ProfilePortrait
                personal={personal}
                photoSettings={photoSettings}
                sizePx={72}
                borderColor={palette.hex}
              />
            )}
            <div className="min-w-0">
              {personal.jobTitle.trim() && (
                <p
                  className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] mb-1"
                  style={{ color: palette.textHex }}
                >
                  {personal.jobTitle}
                </p>
              )}
              <h1
                className="text-[36px] font-bold tracking-tight text-slate-950 leading-[0.98]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {personal.fullName || 'Your Full Name'}
              </h1>
            </div>
          </div>

          {summary.trim() && (
            <p
              className="pl-3.5 border-l-2 text-[11.5px] leading-[1.58] text-slate-700 whitespace-pre-line"
              style={{ borderColor: palette.hex }}
            >
              {summary}
            </p>
          )}
        </div>

        {/* Inverted Dark Dossier Contact Card */}
        <div
          className="col-span-5 rounded-lg p-4 text-white flex flex-col justify-center"
          style={{ backgroundColor: palette.sidebarBg }}
        >
          <div
            className="font-mono text-[9.5px] uppercase tracking-[0.2em] mb-2 pb-1.5 border-b border-white/15"
            style={{ color: palette.borderHex }}
          >
            Contact Dossier
          </div>
          <ContactStackList
            items={contactItems}
            rowClassName="flex items-center gap-2"
            iconClassName="w-3 h-3 shrink-0 text-white/75"
            className="space-y-1.5 text-[10.5px] text-white/95"
          />
        </div>
      </header>

      {/* 7/5 Asymmetric Editorial Grid */}
      <div className="pt-6 grid grid-cols-12 gap-7 items-start">
        <main className="col-span-7 space-y-6">
          {mainOrder.map((secId) =>
            secId === 'experience' ? renderExperience() : renderProjects()
          )}
        </main>

        <aside className="col-span-5 space-y-5">
          {validEducation.length > 0 && (
            <section
              data-pdf-block
              className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2.5"
            >
              <h2
                className="text-[10.5px] font-bold uppercase tracking-[0.18em] pb-1 border-b border-slate-200"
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
                    <div key={edu.id} className="space-y-0.5">
                      <h3 className="text-[12px] font-bold text-slate-950">
                        {edu.degree}
                      </h3>
                      <div className="text-[11px] font-medium text-slate-700">
                        {edu.institution}
                      </div>
                      {(dateStr || edu.location) && (
                        <div className="font-mono text-[10px] text-slate-500">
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
          )}

          {validSkills.length > 0 && (
            <section
              data-pdf-block
              className="p-4 rounded-lg border border-slate-200 space-y-2.5"
            >
              <h2
                className="text-[10.5px] font-bold uppercase tracking-[0.18em] pb-1 border-b border-slate-200"
                style={{ color: palette.textHex }}
              >
                Disciplines &amp; Tools
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {validSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10.5px] font-medium px-2 py-0.5 border border-slate-300 text-slate-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {validLanguages.length > 0 && (
            <section
              data-pdf-block
              className="p-4 rounded-lg border border-slate-200 space-y-2"
            >
              <h2
                className="text-[10.5px] font-bold uppercase tracking-[0.18em] pb-1 border-b border-slate-200"
                style={{ color: palette.textHex }}
              >
                Languages
              </h2>
              <div className="space-y-1 text-[11px]">
                {validLanguages.map((lang) => (
                  <div key={lang.id} className="flex justify-between">
                    <span className="font-semibold text-slate-900">
                      {lang.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {lang.proficiency}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {validCertifications.length > 0 && (
            <section
              data-pdf-block
              className="p-4 rounded-lg border border-slate-200 space-y-2"
            >
              <h2
                className="text-[10.5px] font-bold uppercase tracking-[0.18em] pb-1 border-b border-slate-200"
                style={{ color: palette.textHex }}
              >
                Credentials
              </h2>
              <div className="space-y-1.5 text-[11px]">
                {validCertifications.map((cert) => {
                  const meta = formatCertificationMeta(cert);
                  return (
                    <div key={cert.id}>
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
