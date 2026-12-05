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
 * Template 23: Verve Bold Rail (Full-Bleed Color Left Sidebar & Crisp White Main Column)
 */
export const VerveTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  const sidebarFg = palette.onAccentText;
  const isLightOnAccent = sidebarFg === '#FFFFFF';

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
      {/* Bold Saturated Left Rail */}
      <aside
        data-pdf-sidebar="true"
        className="col-span-4 px-6 py-9 space-y-6"
        style={{
          backgroundColor: palette.secondaryHex,
          color: sidebarFg,
        }}
      >
        {hasVisiblePhoto && (
          <div data-pdf-block className="flex justify-center">
            <ProfilePortrait
              personal={personal}
              photoSettings={photoSettings}
              sizePx={86}
              borderColor={isLightOnAccent ? 'rgba(255,255,255,0.45)' : 'rgba(15,23,42,0.25)'}
            />
          </div>
        )}

        {summary.trim() && (
          <section data-pdf-block className="space-y-1.5">
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.16em] pb-1 border-b"
              style={{
                borderColor: isLightOnAccent
                  ? 'rgba(255,255,255,0.25)'
                  : 'rgba(15,23,42,0.2)',
              }}
            >
              Summary
            </h2>
            <p
              className="text-[10.8px] leading-[1.58] whitespace-pre-line"
              style={{ opacity: 0.92 }}
            >
              {summary}
            </p>
          </section>
        )}

        {contactItems.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.16em] pb-1 border-b"
              style={{
                borderColor: isLightOnAccent
                  ? 'rgba(255,255,255,0.25)'
                  : 'rgba(15,23,42,0.2)',
              }}
            >
              Contact Info
            </h2>
            <ContactStackList
              items={contactItems}
              className="space-y-2 text-[10.6px]"
              iconClassName="w-3.5 h-3.5 mt-0.5 shrink-0"
              iconStyle={{ color: sidebarFg, opacity: 0.88 }}
            />
          </section>
        )}

        {validSkills.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.16em] pb-1 border-b"
              style={{
                borderColor: isLightOnAccent
                  ? 'rgba(255,255,255,0.25)'
                  : 'rgba(15,23,42,0.2)',
              }}
            >
              Skills
            </h2>
            <div className="space-y-2">
              {validSkills.map((skill, idx) => {
                const widthPct = Math.max(68, 96 - (idx % 4) * 7);
                return (
                  <div key={skill} className="space-y-1">
                    <div className="text-[10.6px] font-medium truncate">
                      {skill}
                    </div>
                    <div
                      className="h-[2.5px] w-full rounded-full overflow-hidden"
                      style={{
                        backgroundColor: isLightOnAccent
                          ? 'rgba(255,255,255,0.25)'
                          : 'rgba(15,23,42,0.18)',
                      }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: sidebarFg,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {validLanguages.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.16em] pb-1 border-b"
              style={{
                borderColor: isLightOnAccent
                  ? 'rgba(255,255,255,0.25)'
                  : 'rgba(15,23,42,0.2)',
              }}
            >
              Languages
            </h2>
            <div className="space-y-2">
              {validLanguages.map((lang) => {
                const pct = LANGUAGE_PROFICIENCY_PERCENT[lang.proficiency] ?? 70;
                return (
                  <div key={lang.id} className="space-y-1">
                    <div className="flex justify-between text-[10.8px]">
                      <span className="font-semibold">{lang.name}</span>
                      <span style={{ opacity: 0.8 }}>{lang.proficiency}</span>
                    </div>
                    <div
                      className="h-[2.5px] w-full rounded-full overflow-hidden"
                      style={{
                        backgroundColor: isLightOnAccent
                          ? 'rgba(255,255,255,0.25)'
                          : 'rgba(15,23,42,0.18)',
                      }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: sidebarFg,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </aside>

      {/* Crisp White Right Main Column */}
      <main className="col-span-8 px-8 py-9 space-y-5">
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

        {orderedSectionIds.map((secId) => renderOrderedSection(secId))}

        {validCertifications.length > 0 && (
          <section data-pdf-block className="space-y-2">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900 pb-1 border-b border-slate-200">
              Certifications
            </h2>
            <div className="space-y-1.5">
              {validCertifications.map((cert) => {
                const meta = formatCertificationMeta(cert);
                return (
                  <div key={cert.id} className="text-[11.2px] text-slate-800">
                    <span className="font-semibold">{cert.name}</span>
                    {meta && <span className="text-slate-500"> · {meta}</span>}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
