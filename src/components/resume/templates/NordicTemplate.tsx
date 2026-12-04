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
 * Template 9: Nordic Split (Scandinavian Modern Right-Sidebar Layout)
 */
export const NordicTemplate: React.FC<TemplateProps> = ({ data }) => {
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
        <section key="experience">
          <h2
            data-pdf-block
            className="text-[11px] font-bold uppercase tracking-[0.16em] mb-3.5"
            style={{ color: palette.textHex }}
          >
            Work Experience
          </h2>
          <div
            className="space-y-4 border-l-2 pl-4 ml-1"
            style={{ borderColor: palette.borderHex }}
          >
            {validExperience.map((exp) => {
              const dateStr = formatDateRange(
                exp.startDate,
                exp.endDate,
                exp.isCurrent
              );
              const bullets = getExperienceBullets(exp);
              return (
                <div key={exp.id} data-pdf-block className="relative">
                  <span
                    className="w-2.5 h-2.5 rounded-full absolute -left-[21.5px] top-1 border-2 border-white"
                    style={{ backgroundColor: palette.hex }}
                  />
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[13px] font-bold text-slate-900">
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                    {dateStr && (
                      <span
                        className="text-[10.5px] font-semibold px-2 py-0.5 rounded-xs shrink-0"
                        style={{
                          backgroundColor: palette.lightBg,
                          color: palette.secondaryHex,
                        }}
                      >
                        {dateStr}
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] font-medium text-slate-500 mt-0.5">
                    {exp.company}
                    {exp.location ? ` · ${exp.location}` : ''}
                  </div>
                  <ResumeBulletList
                    bullets={bullets}
                    variant="dot"
                    markerColor={palette.hex}
                    listClassName="mt-2 space-y-1"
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
          <h2
            data-pdf-block
            className="text-[11px] font-bold uppercase tracking-[0.16em] mb-3"
            style={{ color: palette.textHex }}
          >
            Education
          </h2>
          <div
            className="space-y-3 border-l-2 pl-4 ml-1"
            style={{ borderColor: palette.borderHex }}
          >
            {validEducation.map((edu) => {
              const dateStr = formatDateRange(
                edu.startDate,
                edu.endDate,
                false
              );
              return (
                <div key={edu.id} data-pdf-block className="relative">
                  <span
                    className="w-2 h-2 rounded-full absolute -left-[19.5px] top-1.5"
                    style={{ backgroundColor: palette.hex }}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[12.5px] font-bold text-slate-900">
                      {edu.degree}
                    </h3>
                    {dateStr && (
                      <span className="text-[10.5px] text-slate-500 shrink-0">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] font-medium text-slate-600">
                    {edu.institution}
                    {edu.location ? ` · ${edu.location}` : ''}
                  </div>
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
        <section key="projects">
          <h2
            data-pdf-block
            className="text-[11px] font-bold uppercase tracking-[0.16em] mb-2.5"
            style={{ color: palette.textHex }}
          >
            Key Projects
          </h2>
          <div className="space-y-2.5">
            {validProjects.map((proj) => (
              <div
                key={proj.id}
                data-pdf-block
                className="p-3 rounded-lg border border-slate-200/90 bg-slate-50/40"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <h3 className="text-[12px] font-bold text-slate-900 min-w-0 break-words">
                    {proj.title}
                  </h3>
                  {proj.url.trim() && (
                    <span
                      className="text-[10.5px] font-medium min-w-0 break-all"
                      style={{ color: palette.textHex }}
                    >
                      {proj.url}
                    </span>
                  )}
                </div>
                {proj.technologies.trim() && (
                  <div className="text-[10.5px] text-slate-500 mt-0.5">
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
      );
    }

    return null;
  };

  return (
    <div className="w-full min-h-[1123px] flex bg-white text-slate-900 font-sans">
      {/* Main Left Column */}
      <main className="flex-1 px-9 py-10 space-y-6">
        <header
          data-pdf-block
          className="pb-5 border-b"
          style={{ borderColor: palette.borderHex }}
        >
          {personal.jobTitle.trim() && (
            <div
              className="inline-block text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-xs mb-2"
              style={{
                backgroundColor: palette.lightBg,
                color: palette.textHex,
              }}
            >
              {personal.jobTitle}
            </div>
          )}
          <h1 className="text-[28px] font-extrabold tracking-tight text-slate-950 leading-tight">
            {personal.fullName || 'Your Full Name'}
          </h1>
          {summary.trim() && (
            <p className="mt-3 text-[11.5px] leading-[1.62] text-slate-600 whitespace-pre-line">
              {summary}
            </p>
          )}
        </header>

        {orderedSectionIds.map((secId) => renderOrderedSection(secId))}
      </main>

      {/* Soft Tinted Right Sidebar */}
      <aside
        data-pdf-sidebar="true"
        className="w-[255px] shrink-0 px-6 py-10 flex flex-col gap-6 border-l"
        style={{
          backgroundColor: palette.lightBg,
          borderColor: palette.borderHex,
        }}
      >
        {hasVisiblePhoto && (
          <div className="flex justify-center" data-pdf-block>
            <ProfilePortrait
              personal={personal}
              photoSettings={photoSettings}
              sizePx={96}
              borderColor={palette.hex}
            />
          </div>
        )}

        {contactItems.length > 0 && (
          <div className="space-y-2.5" data-pdf-block>
            <h2
              className="text-[10.5px] font-bold uppercase tracking-[0.16em] pb-1.5 border-b"
              style={{
                color: palette.secondaryHex,
                borderColor: palette.borderHex,
              }}
            >
              Contact Details
            </h2>
            <ContactStackList
              items={contactItems}
              rowClassName="flex items-start gap-2"
              iconClassName="w-3.5 h-3.5 shrink-0 mt-0.5"
              iconStyle={{ color: palette.textHex }}
              className="space-y-2 text-[11px] text-slate-700"
            />
          </div>
        )}

        {validSkills.length > 0 && (
          <div className="space-y-2.5" data-pdf-block>
            <h2
              className="text-[10.5px] font-bold uppercase tracking-[0.16em] pb-1.5 border-b"
              style={{
                color: palette.secondaryHex,
                borderColor: palette.borderHex,
              }}
            >
              Expertise & Skills
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {validSkills.map((skill) => (
                <span
                  key={skill}
                  className="text-[10.5px] font-medium px-2.5 py-1 rounded-md bg-white text-slate-800 border shadow-2xs"
                  style={{ borderColor: palette.borderHex }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {validLanguages.length > 0 && (
          <div className="space-y-2.5" data-pdf-block>
            <h2
              className="text-[10.5px] font-bold uppercase tracking-[0.16em] pb-1.5 border-b"
              style={{
                color: palette.secondaryHex,
                borderColor: palette.borderHex,
              }}
            >
              Languages
            </h2>
            <div className="space-y-2.5">
              {validLanguages.map((lang) => {
                const pct =
                  LANGUAGE_PROFICIENCY_PERCENT[lang.proficiency] || 70;
                return (
                  <div key={lang.id} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-semibold text-slate-800">
                        {lang.name}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {lang.proficiency}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: palette.hex,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {validCertifications.length > 0 && (
          <div className="space-y-2.5" data-pdf-block>
            <h2
              className="text-[10.5px] font-bold uppercase tracking-[0.16em] pb-1.5 border-b"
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
                  <div
                    key={cert.id}
                    className="p-2.5 rounded-md bg-white/80 border"
                    style={{ borderColor: palette.borderHex }}
                  >
                    <div className="text-[11px] font-bold text-slate-900 leading-snug">
                      {cert.name}
                    </div>
                    {meta && (
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {meta}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
