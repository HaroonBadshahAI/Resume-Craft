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
 * Template 16: Prestige Right-Rail (White Experience Left & Dark Slate Right Sidebar)
 */
export const PrestigeTemplate: React.FC<TemplateProps> = ({ data }) => {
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
                    itemClassName="text-[11.2px] leading-[1.55] text-slate-700"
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
                    <p className="text-[11px] text-slate-600 mt-1">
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
            Key Projects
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
      {/* Left Main Content Column (65%) */}
      <main className="col-span-8 px-9 py-9 space-y-5">
        <header data-pdf-block className="space-y-1">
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

      {/* Right Dark Slate Sidebar (35%) */}
      <aside
        data-pdf-sidebar="true"
        className="col-span-4 px-6 py-9 text-slate-100 space-y-6"
        style={{ backgroundColor: '#111827' }}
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
            <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white pb-1.5 border-b border-white/15">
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
            <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white pb-1.5 border-b border-white/15">
              Skills
            </h2>
            <div className="space-y-1.5">
              {validSkills.map((skill) => (
                <div
                  key={skill}
                  className="flex items-center justify-between gap-2 text-[11px] text-slate-100"
                >
                  <span className="truncate">{skill}</span>
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: palette.borderHex }}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {validLanguages.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white pb-1.5 border-b border-white/15">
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
            <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white pb-1.5 border-b border-white/15">
              Certifications
            </h2>
            <div className="space-y-2">
              {validCertifications.map((cert) => {
                const meta = formatCertificationMeta(cert);
                return (
                  <div key={cert.id} className="space-y-0.5">
                    <div className="text-[11px] font-semibold text-white leading-snug">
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
  );
};
