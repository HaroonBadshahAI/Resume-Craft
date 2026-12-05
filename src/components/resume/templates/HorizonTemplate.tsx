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
 * Template 17: Horizon Banner (Solid Accent Header + Tinted Left Column + White Experience Column)
 */
export const HorizonTemplate: React.FC<TemplateProps> = ({ data }) => {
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
            className="text-[12px] font-bold uppercase tracking-[0.12em] pb-1 border-b"
            style={{ color: palette.textHex, borderColor: palette.borderHex }}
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
                    variant="disc"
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
            className="text-[12px] font-bold uppercase tracking-[0.12em] pb-1 border-b"
            style={{ color: palette.textHex, borderColor: palette.borderHex }}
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
        <section key="projects" className="space-y-2.5">
          <h2
            data-pdf-block
            className="text-[12px] font-bold uppercase tracking-[0.12em] pb-1 border-b"
            style={{ color: palette.textHex, borderColor: palette.borderHex }}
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
    <div className="w-full min-h-[1123px] bg-white text-slate-900 font-sans flex flex-col">
      {/* Full-Bleed Accent Header Banner */}
      <header
        data-pdf-block
        className="px-9 py-6 flex items-center justify-between gap-6"
        style={{
          backgroundColor: palette.secondaryHex,
          color: '#FFFFFF',
        }}
      >
        <div className="flex-1 min-w-0 space-y-2">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight leading-tight text-white">
              {personal.fullName || 'Your Full Name'}
            </h1>
            {personal.jobTitle.trim() && (
              <p className="text-[13px] font-medium text-white/85 mt-0.5">
                {personal.jobTitle}
              </p>
            )}
          </div>

          <ContactInlineList
            items={contactItems}
            showIconsFor="all"
            iconClassName="w-3 h-3 shrink-0 text-white/85"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.8px] text-white/95"
          />
        </div>

        {hasVisiblePhoto && (
          <ProfilePortrait
            personal={personal}
            photoSettings={photoSettings}
            sizePx={84}
            borderColor="rgba(255,255,255,0.4)"
          />
        )}
      </header>

      {/* Split Two-Column Body */}
      <div className="flex-1 grid grid-cols-12">
        {/* Soft Tinted Left Rail */}
        <aside
          data-pdf-sidebar="true"
          className="col-span-4 px-6 py-7 space-y-5 border-r"
          style={{
            backgroundColor: palette.lightBg,
            borderColor: palette.borderHex,
          }}
        >
          {summary.trim() && (
            <section data-pdf-block className="space-y-1.5">
              <h2
                className="text-[11.5px] font-bold uppercase tracking-[0.12em] pb-1 border-b"
                style={{ color: palette.textHex, borderColor: palette.borderHex }}
              >
                Summary
              </h2>
              <p className="text-[11px] leading-[1.58] text-slate-700 whitespace-pre-line">
                {summary}
              </p>
            </section>
          )}

          {validSkills.length > 0 && (
            <section data-pdf-block className="space-y-2">
              <h2
                className="text-[11.5px] font-bold uppercase tracking-[0.12em] pb-1 border-b"
                style={{ color: palette.textHex, borderColor: palette.borderHex }}
              >
                Core Skills
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {validSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10.5px] font-semibold px-2 py-0.5 rounded-sm bg-white border"
                    style={{
                      borderColor: palette.borderHex,
                      color: palette.secondaryHex,
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {validLanguages.length > 0 && (
            <section data-pdf-block className="space-y-1.5">
              <h2
                className="text-[11.5px] font-bold uppercase tracking-[0.12em] pb-1 border-b"
                style={{ color: palette.textHex, borderColor: palette.borderHex }}
              >
                Languages
              </h2>
              <div className="space-y-1 text-[11px]">
                {validLanguages.map((lang) => (
                  <div key={lang.id} className="flex justify-between">
                    <span className="font-semibold text-slate-900">
                      {lang.name}
                    </span>
                    <span className="text-slate-600">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {validCertifications.length > 0 && (
            <section data-pdf-block className="space-y-1.5">
              <h2
                className="text-[11.5px] font-bold uppercase tracking-[0.12em] pb-1 border-b"
                style={{ color: palette.textHex, borderColor: palette.borderHex }}
              >
                Certifications
              </h2>
              <div className="space-y-1.5 text-[10.8px]">
                {validCertifications.map((cert) => {
                  const meta = formatCertificationMeta(cert);
                  return (
                    <div key={cert.id}>
                      <div className="font-semibold text-slate-900">
                        {cert.name}
                      </div>
                      {meta && (
                        <div className="text-[10px] text-slate-600">{meta}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </aside>

        {/* Crisp White Main Experience Column */}
        <main className="col-span-8 px-7 py-7 space-y-5">
          {orderedSectionIds.map((secId) => renderOrderedSection(secId))}
        </main>
      </div>
    </div>
  );
};
