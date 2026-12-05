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
 * Template 22: Obsidian Rail (Deep Charcoal Left Rail & White Wave-Accented Main Canvas)
 */
export const ObsidianTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience" className="space-y-3">
          <h2
            data-pdf-block
            className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-200"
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
                    <div
                      className="text-[11.5px] font-semibold"
                      style={{ color: palette.textHex }}
                    >
                      {[exp.company, exp.location].filter(Boolean).join(' · ')}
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
        <section key="education" className="space-y-2.5">
          <h2
            data-pdf-block
            className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-200"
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
                  <h3 className="text-[12.5px] font-bold text-slate-950">
                    {edu.degree}
                  </h3>
                  <div
                    className="text-[11.5px] font-semibold"
                    style={{ color: palette.textHex }}
                  >
                    {edu.institution}
                  </div>
                  {(dateStr || edu.location) && (
                    <div className="text-[10.5px] text-slate-500">
                      {[dateStr, edu.location].filter(Boolean).join(' · ')}
                    </div>
                  )}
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
            className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-200"
          >
            Projects
          </h2>
          <div className="space-y-2.5">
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
    <div className="w-full min-h-[1123px] bg-white text-slate-900 font-sans grid grid-cols-12">
      {/* Deep Obsidian Left Rail */}
      <aside
        data-pdf-sidebar="true"
        className="col-span-4 px-6 py-9 text-slate-100 space-y-6"
        style={{ backgroundColor: '#111318' }}
      >
        {hasVisiblePhoto && (
          <div data-pdf-block className="flex justify-center">
            <ProfilePortrait
              personal={personal}
              photoSettings={photoSettings}
              sizePx={88}
              borderColor={palette.borderHex}
            />
          </div>
        )}

        {contactItems.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.16em] pb-1.5 border-b border-white/15"
              style={{ color: palette.borderHex }}
            >
              Contact Info
            </h2>
            <ContactStackList
              items={contactItems}
              className="space-y-2 text-[10.8px] text-slate-200"
              iconClassName="w-3.5 h-3.5 mt-0.5 shrink-0"
              iconStyle={{ color: palette.borderHex }}
            />
          </section>
        )}

        {validSkills.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.16em] pb-1.5 border-b border-white/15"
              style={{ color: palette.borderHex }}
            >
              Skills
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {validSkills.map((skill) => (
                <span
                  key={skill}
                  className="text-[10.2px] font-medium px-2.5 py-0.5 rounded-full border border-white/15 bg-white/8 text-slate-100"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {validLanguages.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.16em] pb-1.5 border-b border-white/15"
              style={{ color: palette.borderHex }}
            >
              Languages
            </h2>
            <div className="space-y-2">
              {validLanguages.map((lang) => {
                const pct = LANGUAGE_PROFICIENCY_PERCENT[lang.proficiency] ?? 70;
                return (
                  <div key={lang.id} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-medium text-white">{lang.name}</span>
                      <span className="text-[10px] text-slate-400">
                        {lang.proficiency}
                      </span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: palette.borderHex,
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
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.16em] pb-1.5 border-b border-white/15"
              style={{ color: palette.borderHex }}
            >
              Certifications
            </h2>
            <div className="space-y-2">
              {validCertifications.map((cert) => {
                const meta = formatCertificationMeta(cert);
                return (
                  <div key={cert.id} className="space-y-0.5">
                    <div className="text-[11px] font-semibold text-white">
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

      {/* Main White Content Column with Subtle Contour Lines */}
      <main className="relative col-span-8 px-8 py-9 space-y-5 overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 240 160"
          className="pointer-events-none absolute top-0 right-0 w-56 h-36 opacity-[0.1]"
          fill="none"
        >
          <path
            d="M240 12C170 22 115 62 70 130M240 42C175 50 128 85 92 155"
            stroke={palette.hex}
            strokeWidth="1.5"
          />
        </svg>

        <header data-pdf-block className="relative space-y-1">
          <h1 className="text-[30px] font-extrabold tracking-tight text-slate-950 leading-tight">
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
        </header>

        {summary.trim() && (
          <section data-pdf-block className="space-y-1.5">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-200">
              Summary
            </h2>
            <p className="text-[11.4px] leading-[1.6] text-slate-700 whitespace-pre-line">
              {summary}
            </p>
          </section>
        )}

        {orderedSectionIds.map((secId) => renderOrderedSection(secId))}
      </main>
    </div>
  );
};
