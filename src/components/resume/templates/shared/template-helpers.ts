import {
  AccentColorOption,
  CertificationItem,
  CustomLinkItem,
  DEFAULT_SECTION_ORDER,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  LanguageProficiency,
  PersonalInfo,
  ProjectItem,
  ReorderableSectionId,
  ResumeData,
} from '../../../../lib/resume/types';
import {
  formatMonthYear,
  getAccentPalette,
  getValidCustomLinks,
} from '../../../../lib/resume/sample-data';

export interface ContactEntry {
  key: string;
  kind: 'location' | 'phone' | 'email' | 'linkedin' | 'website' | 'custom';
  value: string;
  label?: string;
}

export interface PreparedTemplateData {
  palette: AccentColorOption;
  validExperience: ExperienceItem[];
  validEducation: EducationItem[];
  validSkills: string[];
  validLanguages: LanguageItem[];
  validProjects: ProjectItem[];
  validCertifications: CertificationItem[];
  validCustomLinks: CustomLinkItem[];
  orderedSectionIds: ReorderableSectionId[];
  contactItems: ContactEntry[];
  hasVisiblePhoto: boolean;
}

export const LANGUAGE_PROFICIENCY_PERCENT: Record<LanguageProficiency, number> = {
  Native: 100,
  Fluent: 90,
  Advanced: 75,
  Intermediate: 55,
  Basic: 35,
};

export function getNormalizedSectionOrder(
  rawOrder?: ReorderableSectionId[]
): ReorderableSectionId[] {
  const validSet = new Set<ReorderableSectionId>(DEFAULT_SECTION_ORDER);
  if (!Array.isArray(rawOrder) || rawOrder.length === 0) {
    return [...DEFAULT_SECTION_ORDER];
  }
  const deduped = Array.from(
    new Set(rawOrder.filter((id): id is ReorderableSectionId => validSet.has(id)))
  );
  for (const defId of DEFAULT_SECTION_ORDER) {
    if (!deduped.includes(defId)) {
      deduped.push(defId);
    }
  }
  return deduped;
}

export function buildContactEntries(
  personal: PersonalInfo,
  order: Array<'location' | 'phone' | 'email' | 'linkedin' | 'website' | 'custom'> = [
    'email',
    'phone',
    'location',
    'linkedin',
    'website',
    'custom',
  ]
): ContactEntry[] {
  const entries: ContactEntry[] = [];
  const customLinks = getValidCustomLinks(personal);

  for (const slot of order) {
    if (slot === 'email' && personal.email.trim()) {
      entries.push({ key: 'email', kind: 'email', value: personal.email.trim() });
    } else if (slot === 'phone' && personal.phone.trim()) {
      entries.push({ key: 'phone', kind: 'phone', value: personal.phone.trim() });
    } else if (slot === 'location' && personal.location.trim()) {
      entries.push({
        key: 'location',
        kind: 'location',
        value: personal.location.trim(),
      });
    } else if (slot === 'linkedin' && personal.linkedin.trim()) {
      entries.push({
        key: 'linkedin',
        kind: 'linkedin',
        value: personal.linkedin.trim(),
      });
    } else if (slot === 'website' && personal.website.trim()) {
      entries.push({
        key: 'website',
        kind: 'website',
        value: personal.website.trim(),
      });
    } else if (slot === 'custom') {
      for (const link of customLinks) {
        entries.push({
          key: `custom-${link.id}`,
          kind: 'custom',
          value: link.url.trim(),
          label: link.label.trim(),
        });
      }
    }
  }

  return entries;
}

export function getExperienceBullets(exp: ExperienceItem): string[] {
  return exp.achievements.map((b) => b.trim()).filter(Boolean);
}

export function formatCertificationMeta(cert: CertificationItem): string {
  const dateStr = formatMonthYear(cert.issueDate);
  return [cert.issuer.trim(), dateStr].filter(Boolean).join(' · ');
}

export function prepareTemplateData(
  data: ResumeData,
  contactOrder?: Array<'location' | 'phone' | 'email' | 'linkedin' | 'website' | 'custom'>
): PreparedTemplateData {
  const palette = getAccentPalette(data.accentColor);

  const validExperience = data.experience.filter(
    (e) =>
      e.jobTitle.trim() ||
      e.company.trim() ||
      e.achievements.some((a) => a.trim())
  );
  const validEducation = data.education.filter(
    (e) => e.degree.trim() || e.institution.trim() || e.description.trim()
  );
  const validSkills = data.skills.map((s) => s.trim()).filter(Boolean);
  const validLanguages = data.languages.filter((l) => l.name.trim());
  const validProjects = data.projects.filter(
    (p) => p.title.trim() || p.description.trim() || p.technologies.trim()
  );
  const validCertifications = data.certifications.filter(
    (c) => c.name.trim() || c.issuer.trim()
  );
  const validCustomLinks = getValidCustomLinks(data.personal);
  const orderedSectionIds = getNormalizedSectionOrder(data.sectionOrder);
  const contactItems = buildContactEntries(data.personal, contactOrder);
  const hasVisiblePhoto = Boolean(data.personal.photo && data.photoSettings.visible);

  return {
    palette,
    validExperience,
    validEducation,
    validSkills,
    validLanguages,
    validProjects,
    validCertifications,
    validCustomLinks,
    orderedSectionIds,
    contactItems,
    hasVisiblePhoto,
  };
}
