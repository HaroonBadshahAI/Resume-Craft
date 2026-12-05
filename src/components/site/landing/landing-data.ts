import { CANONICAL_RESUME_SWATCHES } from '../../../config/brand';
import { calculateATSScore, ATSScoreReport } from '../../../lib/resume/ats-score';
import { READY_TO_USE_STARTER_RESUMES } from '../../../lib/resume/sample-data';
import { ResumeData, TemplateId } from '../../../lib/resume/types';

export interface HeroPreviewPreset {
  id: string;
  shortLabel: string;
  roleLabel: string;
  exampleId: string;
  defaultTemplate: TemplateId;
  defaultAccent: string;
}

export const HERO_PREVIEW_PRESETS: HeroPreviewPreset[] = [
  {
    id: 'marketing',
    shortLabel: 'Marketing',
    roleLabel: 'Senior Digital Marketing',
    exampleId: 'starter-marketing',
    defaultTemplate: 'modern',
    defaultAccent: CANONICAL_RESUME_SWATCHES[1], // #3B5BDB
  },
  {
    id: 'engineering',
    shortLabel: 'Engineering',
    roleLabel: 'Full-Stack Systems',
    exampleId: 'starter-software-engineer',
    defaultTemplate: 'tech',
    defaultAccent: CANONICAL_RESUME_SWATCHES[4], // #1F2937
  },
  {
    id: 'finance',
    shortLabel: 'Consulting',
    roleLabel: 'Strategy & M&A (CFA)',
    exampleId: 'starter-finance-consultant',
    defaultTemplate: 'harvard',
    defaultAccent: CANONICAL_RESUME_SWATCHES[5], // #9F1239
  },
  {
    id: 'design',
    shortLabel: 'Product UX',
    roleLabel: 'Design Systems Lead',
    exampleId: 'starter-product-design',
    defaultTemplate: 'swiss',
    defaultAccent: CANONICAL_RESUME_SWATCHES[0], // #1E3A8A
  },
  {
    id: 'operations',
    shortLabel: 'Operations',
    roleLabel: 'VP Supply Chain',
    exampleId: 'starter-operations-lead',
    defaultTemplate: 'nordic',
    defaultAccent: CANONICAL_RESUME_SWATCHES[3], // #047857
  },
];

export function buildHeroPreviewResume(
  presetId: string,
  templateOverride?: TemplateId,
  accentOverride?: string
): { preset: HeroPreviewPreset; resume: ResumeData } {
  const preset =
    HERO_PREVIEW_PRESETS.find((p) => p.id === presetId) || HERO_PREVIEW_PRESETS[0];
  const starter =
    READY_TO_USE_STARTER_RESUMES.find((s) => s.id === preset.exampleId) ||
    READY_TO_USE_STARTER_RESUMES[0];

  return {
    preset,
    resume: {
      ...starter.data,
      selectedTemplate: templateOverride ?? preset.defaultTemplate,
      accentColor: accentOverride ?? preset.defaultAccent,
    },
  };
}

export interface TrustProofStat {
  value: string;
  label: string;
  detail: string;
}

export const TRUST_PROOF_STATS: TrustProofStat[] = [
  {
    value: '24',
    label: 'Recruiter-tested templates',
    detail: 'Single-column ATS classics, timeline chronologies, editorial broadsheets, and modular grids.',
  },
  {
    value: '5',
    label: 'Complete starter profiles',
    detail: 'Realistic Engineering, Marketing, Finance, UX, and Ops resumes ready to adapt.',
  },
  {
    value: '100%',
    label: 'Browser-only storage',
    detail: 'Drafts, JSON backups, and OCR parsing run locally on your device.',
  },
  {
    value: '$0',
    label: 'Forever free, zero watermarks',
    detail: 'No account walls, no download limits, and no hidden Pro upgrades.',
  },
];

export interface WorkflowStep {
  number: string;
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Import a file or pick a role starter',
    description:
      'Upload an existing PDF, Word (.docx), or Markdown resume locally—or start from a complete industry preset with zero blank-page friction.',
  },
  {
    number: '02',
    title: 'Tune layout, sections, and ATS checks',
    description:
      'Switch across 24 templates, reorder sections, customize accent colors, and fix Critical vs. Suggestion ATS checks against your target job post.',
  },
  {
    number: '03',
    title: 'Export a searchable vector PDF',
    description:
      'Download a true A4 PDF with real selectable text, clickable contact hyperlinks, continuous multi-page sidebars, and zero watermarks.',
  },
];

export interface AtsDemoSample {
  id: 'polished' | 'draft';
  label: string;
  subtitle: string;
  report: ATSScoreReport;
}

export function buildAtsSpotlightSamples(): AtsDemoSample[] {
  const starter = READY_TO_USE_STARTER_RESUMES[1] || READY_TO_USE_STARTER_RESUMES[0];
  const polishedResume: ResumeData = {
    ...starter.data,
    selectedTemplate: 'harvard',
  };

  const draftResume: ResumeData = {
    ...starter.data,
    personal: {
      ...starter.data.personal,
      phone: '',
      linkedin: '',
      website: '',
    },
    summary: 'Software developer looking for backend engineering opportunities.',
    experience: starter.data.experience.slice(0, 1).map((exp) => ({
      ...exp,
      achievements: [
        'Worked on backend APIs and database migrations.',
        'Helped teammates fix bugs in production.',
      ],
    })),
    skills: ['TypeScript', 'Node.js', 'SQL'],
    certifications: [],
    selectedTemplate: 'creative',
  };

  return [
    {
      id: 'polished',
      label: 'Polished Starter',
      subtitle: `${polishedResume.personal.fullName} · Harvard Ivy`,
      report: calculateATSScore(polishedResume),
    },
    {
      id: 'draft',
      label: 'Early Draft',
      subtitle: 'Unoptimized draft with missing signals',
      report: calculateATSScore(draftResume),
    },
  ];
}

export interface LandingFaqItem {
  id: string;
  question: string;
  answer: string;
  linkLabel?: string;
  linkTo?: string;
}

export const LANDING_FAQ_ITEMS: LandingFaqItem[] = [
  {
    id: 'really-free',
    question: 'Is ResumeCraft actually 100% free with no watermarks or limits?',
    answer:
      'Yes. All 24 resume templates, unlimited A4 PDF downloads, ATS diagnostics, rule-based writing suggestions, and PDF/Word imports are free without creating an account or entering a card.',
  },
  {
    id: 'privacy-storage',
    question: 'Where is my resume data stored? Is anything uploaded?',
    answer:
      'Your resume stays exclusively inside your own browser storage (localStorage). Nothing is transmitted to an external database or AI API, and you can export or restore a full JSON backup anytime.',
    linkLabel: 'Read Privacy Architecture',
    linkTo: '/privacy',
  },
  {
    id: 'ats-searchable',
    question: 'Can applicant tracking systems read the exported PDFs?',
    answer:
      'Yes. Every exported PDF embeds an invisible selectable text layer aligned with visual headings and bullets, preserves clickable email/URL hyperlinks, and avoids cutting lines across page breaks.',
    linkLabel: 'Read the ATS Checklist',
    linkTo: '/guides/how-to-pass-ats-screening',
  },
  {
    id: 'import-formats',
    question: 'Which existing resume files can I import into the Builder?',
    answer:
      'You can import native PDFs, Microsoft Word (.docx) files, Markdown, plain text, or scanned image PDFs (via client-side OCR) with geometry-aware reading order, section detection, and a review drawer before replacing your draft.',
  },
  {
    id: 'multiple-resumes',
    question: 'Can I keep tailored resumes for different roles?',
    answer:
      'Yes. The Builder lets you store and switch between up to 3 tailored local resumes right in your browser, or export unlimited JSON backups for archiving extra versions.',
  },
  {
    id: 'switch-templates',
    question: 'Will switching templates erase my text or portrait photo?',
    answer:
      'No. Your content, section order, accent color, and uploaded photo settings are preserved independently of the selected layout so you can compare all 24 designs freely.',
    linkLabel: 'Browse all 24 templates',
    linkTo: '/templates',
  },
];
