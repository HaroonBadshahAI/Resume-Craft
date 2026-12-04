import React from 'react';
import { ReorderableSectionId, ResumeData } from '../../../lib/resume/types';
import { formatDateRange } from '../../../lib/resume/sample-data';
import { getContrastTextColor } from '../../../lib/resume/color-utils';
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
 * Template 10: Metro Creative Timeline (Agency & Creative Director Layout)
 */
export const MetroTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  const skillBadgeText = getContrastTextColor(palette.secondaryHex);

  const renderOrderedSection = (secId: ReorderableSectionId) => {
    if (secId === 'experience' && validExperience.length > 0) {
      return (
        <section key="experience">
          <div data-pdf-block className="flex items-center gap-2.5 mb-3.5">
            <span
              className="w-3 h-3 rounded-xs"
              style={{ backgroundColor: palette.hex }}
            />
            <h2 className="text-[12px] font-black uppercase tracking-[0.15em] text-slate-950">
              Career Timeline
            </h2>
          </div>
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
                  className="p-3.5 rounded-lg border border-slate-200 border-l-4 bg-white"
                  style={{ borderLeftColor: palette.hex }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-slate-950">
                      {exp.jobTitle || 'Role Title'}
                    </h3>
                    {dateStr && (
                      <span className="text-[10.5px] font-bold text-slate-500 shrink-0">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  <div
                    className="text-[11.5px] font-semibold mt-0.5"
                    style={{ color: palette.textHex }}
                  >
                    {exp.company}
                    {exp.location ? ` · ${exp.location}` : ''}
                  </div>
                  <ResumeBulletList
                    bullets={bullets}
                    variant="square"
                    markerColor={palette.textHex}
                    listClassName="mt-2 space-y-1"
                    itemClassName="text-[11.2px] leading-[1.5] text-slate-700"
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
          <div data-pdf-block className="flex items-center gap-2.5 mb-3">
            <span
              className="w-3 h-3 rounded-xs"
              style={{ backgroundColor: palette.hex }}
            />
            <h2 className="text-[12px] font-black uppercase tracking-[0.15em] text-slate-950">
              Education
            </h2>
          </div>
          <div className="space-y-3">
            {validEducation.map((edu) => {
              const dateStr = formatDateRange(
                edu.startDate,
                edu.endDate,
                false
              );
              return (
                <div
                  key={edu.id}
                  data-pdf-block
                  className="p-3.5 rounded-lg border border-slate-200 border-l-4 bg-slate-50/50"
                  style={{ borderLeftColor: palette.borderHex }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[12.5px] font-bold text-slate-950">
                      {edu.degree}
                    </h3>
                    {dateStr && (
                      <span className="text-[10.5px] font-bold text-slate-500 shrink-0">
                        {dateStr}
                      </span>
                    )}
                  </div>
                  <div
                    className="text-[11.5px] font-semibold mt-0.5"
                    style={{ color: palette.textHex }}
                  >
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
          <div data-pdf-block className="flex items-center gap-2.5 mb-3">
            <span
              className="w-3 h-3 rounded-xs"
              style={{ backgroundColor: palette.hex }}
            />
            <h2 className="text-[12px] font-black uppercase tracking-[0.15em] text-slate-950">
              Featured Projects & Case Studies
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {validProjects.map((proj) => (
              <div
                key={proj.id}
                data-pdf-block
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <h3 className="text-[12px] font-bold text-slate-950 min-w-0 break-words">
                    {proj.title}
                  </h3>
                  {proj.url.trim() && (
                    <span
                      className="text-[10.5px] font-semibold min-w-0 break-all"
                      style={{ color: palette.textHex }}
                    >
                      {proj.url}
                    </span>
                  )}
                </div>
                {proj.technologies.trim() && (
                  <div className="text-[10.5px] font-semibold text-slate-500 mt-0.5">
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
    <div className="w-full min-h-[1123px] bg-white text-slate-900 font-sans flex flex-col">
      {/* Two-Tone Geometric Header Banner */}
      <header data-pdf-block className="grid grid-cols-12">
        <div className="col-span-8 bg-slate-950 text-white px-9 py-8 flex items-center gap-5">
          {hasVisiblePhoto && (
            <ProfilePortrait
              personal={personal}
              photoSettings={photoSettings}
              sizePx={78}
              borderColor={palette.hex}
            />
          )}
          <div>
            {personal.jobTitle.trim() && (
              <span
                className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 rounded-xs mb-2"
                style={{
                  backgroundColor: palette.hex,
                  color: palette.onAccentText,
                }}
              >
                {personal.jobTitle}
              </span>
            )}
            <h1 className="text-[27px] font-black tracking-tight leading-none">
              {personal.fullName || 'Your Full Name'}
            </h1>
          </div>
        </div>
        <div
          className="col-span-4 px-6 py-8 flex flex-col justify-center text-[11px]"
          style={{
            backgroundColor: palette.hex,
            color: palette.onAccentText,
          }}
        >
          <ContactStackList
            items={contactItems}
            rowClassName="flex items-center gap-1.5 font-medium"
            iconClassName="w-3 h-3 shrink-0 opacity-85"
            truncate
            className="space-y-1.5 text-[10.5px]"
          />
        </div>
      </header>

      {/* Summary Banner Strip */}
      {summary.trim() && (
        <section
          data-pdf-block
          className="px-9 py-4 border-b"
          style={{
            backgroundColor: palette.lightBg,
            borderColor: palette.borderHex,
          }}
        >
          <p className="text-[11.5px] leading-[1.6] text-slate-800 font-medium whitespace-pre-line">
            {summary}
          </p>
        </section>
      )}

      {/* Main Content Grid */}
      <div className="flex-1 px-9 py-7 grid grid-cols-12 gap-7">
        {/* Left 8 Columns: Experience, Education, Projects in sectionOrder */}
        <div className="col-span-8 space-y-6">
          {orderedSectionIds.map((secId) => renderOrderedSection(secId))}
        </div>

        {/* Right 4 Columns: Skills, Languages, Certifications */}
        <div className="col-span-4 space-y-6">
          {validSkills.length > 0 && (
            <section data-pdf-block>
              <div className="flex items-center gap-2 mb-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: palette.hex }}
                />
                <h2 className="text-[11.5px] font-black uppercase tracking-[0.14em] text-slate-950">
                  Skills & Tools
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {validSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[10.5px] font-semibold px-2.5 py-1 rounded-xs"
                    style={{
                      backgroundColor: palette.secondaryHex,
                      color: skillBadgeText,
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {validLanguages.length > 0 && (
            <section data-pdf-block>
              <div className="flex items-center gap-2 mb-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: palette.hex }}
                />
                <h2 className="text-[11.5px] font-black uppercase tracking-[0.14em] text-slate-950">
                  Languages
                </h2>
              </div>
              <div className="space-y-1.5">
                {validLanguages.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200"
                  >
                    <span className="font-bold text-slate-900">{l.name}</span>
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: palette.textHex }}
                    >
                      {l.proficiency}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {validCertifications.length > 0 && (
            <section data-pdf-block>
              <div className="flex items-center gap-2 mb-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs"
                  style={{ backgroundColor: palette.hex }}
                />
                <h2 className="text-[11.5px] font-black uppercase tracking-[0.14em] text-slate-950">
                  Certifications
                </h2>
              </div>
              <div className="space-y-2">
                {validCertifications.map((c) => {
                  const meta = formatCertificationMeta(c);
                  return (
                    <div
                      key={c.id}
                      className="text-[11px] p-2.5 rounded border border-slate-200"
                    >
                      <div className="font-bold text-slate-900">{c.name}</div>
                      {meta && (
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {meta}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
