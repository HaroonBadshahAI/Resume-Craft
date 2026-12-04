import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange } from '../../../lib/resume/sample-data';
import { ProfilePortrait } from './ProfilePortrait';
import {
  getExperienceBullets,
  prepareTemplateData,
} from './shared/template-helpers';
import { ContactStackList, ResumeBulletList } from './shared/TemplatePrimitives';

interface TemplateProps {
  data: ResumeData;
}

/**
 * Template 8: Swiss Editorial Grid (International Typographic Style)
 */
export const SwissTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  let sectionCounter = 0;
  const nextNum = () => {
    sectionCounter += 1;
    return String(sectionCounter).padStart(2, '0');
  };

  const profileNum = summary.trim() ? nextNum() : null;

  const orderedElements = orderedSectionIds
    .map((secId: ReorderableSectionId) => {
      if (secId === 'experience' && validExperience.length > 0) {
        const num = nextNum();
        return (
          <section key="experience" className="grid grid-cols-12 py-5 gap-6">
            <div data-pdf-block className="col-span-3 pr-2">
              <div
                className="text-[10px] font-mono font-bold"
                style={{ color: palette.textHex }}
              >
                {num}
              </div>
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900 mt-0.5">
                Experience
              </h2>
            </div>
            <div className="col-span-9 space-y-5">
              {validExperience.map((exp) => {
                const dateStr = formatDateRange(
                  exp.startDate,
                  exp.endDate,
                  exp.isCurrent
                );
                const bullets = getExperienceBullets(exp);
                return (
                  <div key={exp.id} data-pdf-block>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-[13px] font-bold text-slate-950">
                        {exp.jobTitle || 'Role Title'}
                      </h3>
                      {dateStr && (
                        <span className="text-[10.5px] font-mono text-slate-500 shrink-0">
                          {dateStr}
                        </span>
                      )}
                    </div>
                    <div
                      className="text-[11.5px] font-semibold mt-0.5"
                      style={{ color: palette.textHex }}
                    >
                      {exp.company}
                      {exp.location ? ` — ${exp.location}` : ''}
                    </div>
                    <ResumeBulletList
                      bullets={bullets}
                      variant="bar"
                      markerColor={palette.hex}
                      listClassName="mt-2 space-y-1.5"
                      itemClassName="text-[11.3px] leading-[1.52] text-slate-700"
                    />
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      if (secId === 'education' && validEducation.length > 0) {
        const num = nextNum();
        return (
          <section key="education" className="grid grid-cols-12 py-5 gap-6">
            <div data-pdf-block className="col-span-3 pr-2">
              <div
                className="text-[10px] font-mono font-bold"
                style={{ color: palette.textHex }}
              >
                {num}
              </div>
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900 mt-0.5">
                Education
              </h2>
            </div>
            <div className="col-span-9 space-y-3.5">
              {validEducation.map((edu) => {
                const dateStr = formatDateRange(
                  edu.startDate,
                  edu.endDate,
                  false
                );
                return (
                  <div key={edu.id} data-pdf-block>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-[12.5px] font-bold text-slate-950">
                        {edu.degree}
                      </h3>
                      {dateStr && (
                        <span className="text-[10.5px] font-mono text-slate-500 shrink-0">
                          {dateStr}
                        </span>
                      )}
                    </div>
                    <div className="text-[11.5px] font-medium text-slate-700">
                      {edu.institution}
                      {edu.location ? `, ${edu.location}` : ''}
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
        const num = nextNum();
        return (
          <section key="projects" className="grid grid-cols-12 py-5 gap-6">
            <div data-pdf-block className="col-span-3 pr-2">
              <div
                className="text-[10px] font-mono font-bold"
                style={{ color: palette.textHex }}
              >
                {num}
              </div>
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900 mt-0.5">
                Selected Works
              </h2>
            </div>
            <div className="col-span-9 grid grid-cols-2 gap-4">
              {validProjects.map((proj) => (
                <div
                  key={proj.id}
                  data-pdf-block
                  className="border-t-2 pt-2"
                  style={{ borderColor: palette.hex }}
                >
                  <h3 className="text-[12px] font-bold text-slate-950 min-w-0 break-words">
                    {proj.title}
                  </h3>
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
        );
      }

      return null;
    })
    .filter(Boolean);

  const capabilitiesNum =
    validSkills.length > 0 ||
    validLanguages.length > 0 ||
    validCertifications.length > 0
      ? nextNum()
      : null;

  return (
    <div className="w-full min-h-[1123px] bg-white text-slate-950 px-10 py-10 font-sans">
      {/* Top Architectural Grid Header */}
      <header
        data-pdf-block
        className="grid grid-cols-12 border-t-4 border-b border-slate-900 py-6 gap-6 items-start"
        style={{ borderTopColor: palette.hex }}
      >
        <div className="col-span-8 pr-4">
          <div
            className="text-[10px] font-bold uppercase tracking-[0.22em] mb-1.5"
            style={{ color: palette.textHex }}
          >
            Curriculum Vitae — Dossier
          </div>
          <h1 className="text-[32px] font-black tracking-tight text-slate-950 leading-[1.05]">
            {personal.fullName || 'Your Full Name'}
          </h1>
          {personal.jobTitle.trim() && (
            <p className="text-[14px] font-medium text-slate-600 mt-1.5">
              {personal.jobTitle}
            </p>
          )}
        </div>

        <div className="col-span-4 border-l border-slate-200 pl-4 flex flex-col justify-between gap-3">
          {hasVisiblePhoto && (
            <div className="mb-1">
              <ProfilePortrait
                personal={personal}
                photoSettings={photoSettings}
                sizePx={64}
                borderColor={palette.hex}
              />
            </div>
          )}
          <ContactStackList
            items={contactItems}
            rowClassName="flex items-center gap-1.5"
            iconClassName="w-3 h-3 shrink-0"
            accentLinksStyle={{ color: palette.textHex }}
            showIcons
            truncate
            className="space-y-1 text-[10.5px] text-slate-700 leading-snug"
          />
        </div>
      </header>

      {/* Editorial Grid Sections */}
      <div className="divide-y divide-slate-200">
        {profileNum && (
          <section data-pdf-block className="grid grid-cols-12 py-5 gap-6">
            <div className="col-span-3 pr-2">
              <div
                className="text-[10px] font-mono font-bold"
                style={{ color: palette.textHex }}
              >
                {profileNum}
              </div>
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900 mt-0.5">
                Profile
              </h2>
            </div>
            <div className="col-span-9">
              <p className="text-[12px] leading-[1.62] text-slate-800 font-normal whitespace-pre-line">
                {summary}
              </p>
            </div>
          </section>
        )}

        {orderedElements}

        {capabilitiesNum && (
          <section data-pdf-block className="grid grid-cols-12 py-5 gap-6">
            <div className="col-span-3 pr-2">
              <div
                className="text-[10px] font-mono font-bold"
                style={{ color: palette.textHex }}
              >
                {capabilitiesNum}
              </div>
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900 mt-0.5">
                Capabilities
              </h2>
            </div>
            <div className="col-span-9 grid grid-cols-12 gap-6">
              {validSkills.length > 0 && (
                <div className="col-span-7">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Core Disciplines
                  </h3>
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
                </div>
              )}
              <div
                className={
                  validSkills.length > 0
                    ? 'col-span-5 space-y-3'
                    : 'col-span-12 space-y-3'
                }
              >
                {validLanguages.length > 0 && (
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Languages
                    </h3>
                    <div className="space-y-0.5 text-[11px]">
                      {validLanguages.map((l) => (
                        <div key={l.id} className="flex justify-between">
                          <span className="font-medium text-slate-900">
                            {l.name}
                          </span>
                          <span className="text-slate-500">{l.proficiency}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {validCertifications.length > 0 && (
                  <div>
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Credentials
                    </h3>
                    <div className="space-y-1 text-[10.5px]">
                      {validCertifications.map((c) => (
                        <div key={c.id} className="text-slate-800">
                          <span className="font-semibold">{c.name}</span>
                          {c.issuer ? ` — ${c.issuer}` : ''}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
