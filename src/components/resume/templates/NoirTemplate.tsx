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
import { ContactInlineList, ResumeBulletList } from './shared/TemplatePrimitives';

interface TemplateProps {
  data: ResumeData;
}

/**
 * Template 24: Noir Obsidian (Full-Page Dark Slate Portfolio Resume)
 */
export const NoirTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  const luminousAccent = palette.borderHex;

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience" className="space-y-3">
          <h2
            data-pdf-block
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15 text-white"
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
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-white">
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                    {dateStr && (
                      <span className="text-[10.5px] font-medium text-slate-400 shrink-0 tabular-nums">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  {(exp.company || exp.location) && (
                    <div
                      className="text-[11.5px] font-semibold"
                      style={{ color: luminousAccent }}
                    >
                      {[exp.company, exp.location].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  <ResumeBulletList
                    bullets={bullets}
                    variant="dot"
                    markerColor={luminousAccent}
                    listClassName="mt-1.5 space-y-1"
                    itemClassName="text-[11.2px] leading-[1.52] text-slate-300"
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
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15 text-white"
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
                  <h3 className="text-[12.5px] font-bold text-white">
                    {edu.degree}
                  </h3>
                  <div
                    className="text-[11.5px] font-semibold"
                    style={{ color: luminousAccent }}
                  >
                    {edu.institution}
                  </div>
                  {(dateStr || edu.location) && (
                    <div className="text-[10.5px] text-slate-400">
                      {[dateStr, edu.location].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  {edu.description.trim() && (
                    <p className="text-[11px] text-slate-300 mt-0.5">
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
            className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15 text-white"
          >
            Selected Projects
          </h2>
          <div className="space-y-2.5">
            {validProjects.map((proj) => (
              <div key={proj.id} data-pdf-block className="space-y-0.5">
                <div className="flex items-baseline justify-between gap-2 min-w-0">
                  <h3 className="text-[12px] font-bold text-white min-w-0 break-words">
                    {proj.title}
                  </h3>
                  {proj.url.trim() && (
                    <span
                      className="text-[10px] font-medium break-all"
                      style={{ color: luminousAccent }}
                    >
                      {proj.url}
                    </span>
                  )}
                </div>
                {proj.technologies.trim() && (
                  <div className="text-[10px] font-mono text-slate-400">
                    {proj.technologies}
                  </div>
                )}
                {proj.description.trim() && (
                  <p className="text-[11px] text-slate-300 leading-relaxed">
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
    <div
      data-pdf-sidebar="true"
      className="relative w-full min-h-[1123px] text-slate-100 font-sans px-9 py-9 space-y-6 overflow-hidden"
      style={{ backgroundColor: '#13161D' }}
    >
      {/* Subtle Concentric Arc Texture */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 180"
        className="pointer-events-none absolute top-0 right-0 w-64 h-44 opacity-[0.12]"
        fill="none"
      >
        <path
          d="M260 15C185 25 130 68 85 150M260 45C195 55 150 92 115 170"
          stroke={luminousAccent}
          strokeWidth="1.5"
        />
      </svg>

      {/* Dark Header */}
      <header
        data-pdf-block
        className="relative flex items-center justify-between gap-5 pb-4 border-b border-white/15"
      >
        <div className="flex-1 min-w-0 space-y-2">
          <div>
            <h1 className="text-[30px] font-extrabold tracking-tight text-white leading-tight">
              {personal.fullName || 'Your Full Name'}
            </h1>
            {personal.jobTitle.trim() && (
              <p
                className="text-[13.5px] font-semibold mt-0.5"
                style={{ color: luminousAccent }}
              >
                {personal.jobTitle}
              </p>
            )}
          </div>
          <ContactInlineList
            items={contactItems}
            showIconsFor="all"
            iconClassName="w-3 h-3 shrink-0 text-slate-400"
            className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[10.8px] text-slate-300"
          />
        </div>

        {hasVisiblePhoto && (
          <ProfilePortrait
            personal={personal}
            photoSettings={photoSettings}
            sizePx={80}
            borderColor={luminousAccent}
          />
        )}
      </header>

      {/* Two-Column Dark Body */}
      <div className="grid grid-cols-12 gap-7">
        <main className="col-span-7 space-y-5">
          {orderedSectionIds.map((secId) => renderOrderedSection(secId))}
        </main>

        <aside className="col-span-5 space-y-5">
          {summary.trim() && (
            <section data-pdf-block className="space-y-1.5">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15 text-white">
                Summary
              </h2>
              <p className="text-[11px] leading-[1.6] text-slate-300 whitespace-pre-line">
                {summary}
              </p>
            </section>
          )}

          {validSkills.length > 0 && (
            <section data-pdf-block className="space-y-2">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15 text-white">
                Skills
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {validSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10.5px] font-medium px-2.5 py-0.5 rounded-sm bg-white/8 border border-white/15 text-slate-100"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {validLanguages.length > 0 && (
            <section data-pdf-block className="space-y-2">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15 text-white">
                Languages
              </h2>
              <div className="space-y-2">
                {validLanguages.map((lang) => {
                  const pct = LANGUAGE_PROFICIENCY_PERCENT[lang.proficiency] ?? 70;
                  return (
                    <div key={lang.id} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-medium text-white">
                          {lang.name}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {lang.proficiency}
                        </span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-white/12 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: luminousAccent,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {validCertifications.length > 0 && (
            <section data-pdf-block className="space-y-2">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] pb-1 border-b border-white/15 text-white">
                Certifications
              </h2>
              <div className="space-y-1.5">
                {validCertifications.map((cert) => {
                  const meta = formatCertificationMeta(cert);
                  return (
                    <div key={cert.id} className="text-[10.8px]">
                      <div className="font-semibold text-white">
                        {cert.name}
                      </div>
                      {meta && (
                        <div className="text-[10px] text-slate-400">{meta}</div>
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
