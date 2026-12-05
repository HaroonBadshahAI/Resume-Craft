export type TemplateId =
  | 'modern'
  | 'classic'
  | 'minimal'
  | 'creative'
  | 'executive'
  | 'harvard'
  | 'tech'
  | 'swiss'
  | 'nordic'
  | 'metro'
  | 'monarch'
  | 'berlin'
  | 'vanguard'
  | 'atelier'
  | 'prism'
  | 'prestige'
  | 'horizon'
  | 'meridian'
  | 'engage'
  | 'apex'
  | 'nova'
  | 'obsidian'
  | 'verve'
  | 'noir';

export type TemplateCategory = 'professional' | 'modern' | 'creative';

export type AccentColorHex = string;

export interface AccentColorOption {
  id: string;
  name: string;
  hex: AccentColorHex;
  secondaryHex: string;
  lightBg: string;
  borderHex: string;
  sidebarBg: string;
  onAccentText: '#FFFFFF' | '#0F172A';
  textHex: string;
}

export const ACCENT_COLORS: AccentColorOption[] = [
  {
    id: 'indigo',
    name: 'Indigo',
    hex: '#4F46E5',
    secondaryHex: '#3730A3',
    lightBg: '#EEF2FF',
    borderHex: '#C7D2FE',
    sidebarBg: '#1E1B4B',
    onAccentText: '#FFFFFF',
    textHex: '#4F46E5',
  },
  {
    id: 'cobalt',
    name: 'Royal Cobalt',
    hex: '#2563EB',
    secondaryHex: '#1E40AF',
    lightBg: '#EFF6FF',
    borderHex: '#BFDBFE',
    sidebarBg: '#172554',
    onAccentText: '#FFFFFF',
    textHex: '#2563EB',
  },
  {
    id: 'teal',
    name: 'Ocean Teal',
    hex: '#0D9488',
    secondaryHex: '#115E59',
    lightBg: '#F0FDFA',
    borderHex: '#99F6E4',
    sidebarBg: '#134E4A',
    onAccentText: '#FFFFFF',
    textHex: '#0F766E',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    hex: '#059669',
    secondaryHex: '#065F46',
    lightBg: '#ECFDF5',
    borderHex: '#A7F3D0',
    sidebarBg: '#064E3B',
    onAccentText: '#FFFFFF',
    textHex: '#047857',
  },
  {
    id: 'forest',
    name: 'Forest Green',
    hex: '#15803D',
    secondaryHex: '#166534',
    lightBg: '#F0FDF4',
    borderHex: '#BBF7D0',
    sidebarBg: '#14532D',
    onAccentText: '#FFFFFF',
    textHex: '#15803D',
  },
  {
    id: 'charcoal',
    name: 'Charcoal Slate',
    hex: '#334155',
    secondaryHex: '#1E293B',
    lightBg: '#F1F5F9',
    borderHex: '#CBD5E1',
    sidebarBg: '#0F172A',
    onAccentText: '#FFFFFF',
    textHex: '#334155',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Ink',
    hex: '#18181B',
    secondaryHex: '#09090B',
    lightBg: '#F4F4F5',
    borderHex: '#D4D4D8',
    sidebarBg: '#09090B',
    onAccentText: '#FFFFFF',
    textHex: '#18181B',
  },
  {
    id: 'burgundy',
    name: 'Burgundy',
    hex: '#9F1239',
    secondaryHex: '#881337',
    lightBg: '#FFF1F2',
    borderHex: '#FECDD3',
    sidebarBg: '#4C0519',
    onAccentText: '#FFFFFF',
    textHex: '#9F1239',
  },
  {
    id: 'crimson',
    name: 'Crimson',
    hex: '#DC2626',
    secondaryHex: '#991B1B',
    lightBg: '#FEF2F2',
    borderHex: '#FECACA',
    sidebarBg: '#450A0A',
    onAccentText: '#FFFFFF',
    textHex: '#DC2626',
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    hex: '#C2410C',
    secondaryHex: '#9A3412',
    lightBg: '#FFF7ED',
    borderHex: '#FED7AA',
    sidebarBg: '#431407',
    onAccentText: '#FFFFFF',
    textHex: '#C2410C',
  },
  {
    id: 'amber',
    name: 'Warm Amber',
    hex: '#B45309',
    secondaryHex: '#78350F',
    lightBg: '#FFFBEB',
    borderHex: '#FDE68A',
    sidebarBg: '#451A03',
    onAccentText: '#FFFFFF',
    textHex: '#B45309',
  },
  {
    id: 'plum',
    name: 'Royal Violet',
    hex: '#7C3AED',
    secondaryHex: '#5B21B6',
    lightBg: '#F5F3FF',
    borderHex: '#DDD6FE',
    sidebarBg: '#2E1065',
    onAccentText: '#FFFFFF',
    textHex: '#7C3AED',
  },
];

export type LanguageProficiency = 'Native' | 'Fluent' | 'Advanced' | 'Intermediate' | 'Basic';

export const PROFICIENCY_LEVELS: LanguageProficiency[] = [
  'Native',
  'Fluent',
  'Advanced',
  'Intermediate',
  'Basic',
];

export interface PhotoSettings {
  visible: boolean;
  zoom: number; // 1 to 2
  offsetX: number; // -50 to 50 (%)
  offsetY: number; // -50 to 50 (%)
  shape: 'circle' | 'rounded' | 'square';
}

export interface CustomLinkItem {
  id: string;
  label: string;
  url: string;
}

export type ReorderableSectionId = 'experience' | 'education' | 'projects';

export const DEFAULT_SECTION_ORDER: ReorderableSectionId[] = [
  'experience',
  'education',
  'projects',
];

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  photo: string; // Data URL (resized/compressed JPEG/WebP/PNG) or empty string
  customLinks?: CustomLinkItem[];
}

export interface ExperienceItem {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string; // YYYY-MM
  endDate: string; // YYYY-MM
  isCurrent: boolean;
  achievements: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string; // YYYY-MM
  endDate: string; // YYYY-MM
  description: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: LanguageProficiency;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  technologies: string;
  url: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string; // YYYY-MM
}

export interface ResumeData {
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  languages: LanguageItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  selectedTemplate: TemplateId;
  accentColor: AccentColorHex;
  photoSettings: PhotoSettings;
  sectionOrder?: ReorderableSectionId[];
}

export interface TemplateMetadata {
  id: TemplateId;
  name: string;
  category: TemplateCategory;
  tagline: string;
  description: string;
  supportsPhotoByDefault: boolean;
  recommendedShape: 'circle' | 'rounded' | 'square';
  badge: string;
}

export const TEMPLATE_DEFINITIONS: TemplateMetadata[] = [
  {
    id: 'modern',
    name: 'Modern Professional',
    category: 'modern',
    tagline: 'Dark sidebar & structured hierarchy',
    description:
      'Features an accent-toned left sidebar for contact details, portrait, skills, and languages paired with a crisp main column for experience and education.',
    supportsPhotoByDefault: true,
    recommendedShape: 'circle',
    badge: 'Most Popular',
  },
  {
    id: 'classic',
    name: 'Classic Corporate',
    category: 'professional',
    tagline: 'Timeless serif headings & formal rules',
    description:
      'Traditional single-column layout with centered contact header, refined serif section headings, and horizontal dividers favored by corporate recruiters.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Recruiter Favorite',
  },
  {
    id: 'harvard',
    name: 'Harvard Ivy',
    category: 'professional',
    tagline: 'Wall Street & consulting single-column standard',
    description:
      'Modeled on the Ivy League & management consulting standard with formal serif typography, full-width horizontal rules, and right-aligned dates.',
    supportsPhotoByDefault: false,
    recommendedShape: 'square',
    badge: 'Finance & Consulting',
  },
  {
    id: 'minimal',
    name: 'Minimal ATS',
    category: 'professional',
    tagline: 'Ultra-clean parser-optimized layout',
    description:
      'Distraction-free single-column architecture with high-contrast sans-serif typography, clear date alignments, and maximum reading clarity.',
    supportsPhotoByDefault: false,
    recommendedShape: 'rounded',
    badge: 'ATS Optimized',
  },
  {
    id: 'executive',
    name: 'Executive',
    category: 'professional',
    tagline: 'Premium dark navy & warm gold accents',
    description:
      'Boardroom-grade layout with a commanding dark header, refined rule dividers, structured competency blocks, and executive typography.',
    supportsPhotoByDefault: true,
    recommendedShape: 'square',
    badge: 'Leadership',
  },
  {
    id: 'tech',
    name: 'Tech Minimal (LaTeX)',
    category: 'modern',
    tagline: 'Awesome-CV inspired monospace & stack matrix',
    description:
      'Engineered for software developers, data scientists, and technical PMs with numbered monospace headers and a prominent technical stack bar.',
    supportsPhotoByDefault: false,
    recommendedShape: 'rounded',
    badge: 'Engineering & Data',
  },
  {
    id: 'nordic',
    name: 'Nordic Split',
    category: 'modern',
    tagline: 'Scandinavian humanist layout & right sidebar',
    description:
      'Airy left main column with timeline dots paired with a soft accent-tinted right sidebar housing contact details, skills, and visual language bars.',
    supportsPhotoByDefault: true,
    recommendedShape: 'circle',
    badge: 'Modern Humanist',
  },
  {
    id: 'creative',
    name: 'Creative Studio',
    category: 'creative',
    tagline: 'Bold header banner & modern two-column grid',
    description:
      'Designed for marketers, designers, and product builders with a vibrant header block, integrated portrait, and asymmetric two-column body.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Design & Marketing',
  },
  {
    id: 'swiss',
    name: 'Swiss Editorial Grid',
    category: 'creative',
    tagline: 'International Typographic Style 12-col grid',
    description:
      'Architectural exposed hairline rules with a 3-column numbered section index on the left and 9-column editorial content blocks on the right.',
    supportsPhotoByDefault: true,
    recommendedShape: 'square',
    badge: 'Editorial & Product',
  },
  {
    id: 'metro',
    name: 'Metro Creative',
    category: 'creative',
    tagline: 'Two-tone geometric header & timeline cards',
    description:
      'Agency-ready layout featuring a split dark-and-accent geometric header banner, accent-bordered experience cards, and bold skill badges.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Agency & Creative',
  },
  {
    id: 'monarch',
    name: 'Monarch Executive',
    category: 'professional',
    tagline: 'Monogram letterhead & boardroom competency grid',
    description:
      'Executive-suite letterhead with an architectural monogram emblem, left-accented mandate summary, structured competency matrix, and crisp chronological career rows.',
    supportsPhotoByDefault: false,
    recommendedShape: 'square',
    badge: 'VP & Executive',
  },
  {
    id: 'berlin',
    name: 'Berlin Chronology',
    category: 'modern',
    tagline: 'Dedicated left date-rail & milestone timeline',
    description:
      'European precision layout dedicating a structured left gutter to tenure dates and locations along a clean timeline spine for rapid 6-second recruiter scanning.',
    supportsPhotoByDefault: true,
    recommendedShape: 'circle',
    badge: 'Timeline Pro',
  },
  {
    id: 'vanguard',
    name: 'Vanguard Split',
    category: 'modern',
    tagline: 'Tinted masthead banner & asymmetric 65/35 grid',
    description:
      'Combines an airy tinted top masthead with an asymmetric two-column body housing bordered experience cards on the left and proficiency-rated skills on the right.',
    supportsPhotoByDefault: true,
    recommendedShape: 'circle',
    badge: 'Product & SaaS',
  },
  {
    id: 'atelier',
    name: 'Atelier Editorial',
    category: 'creative',
    tagline: 'Serif broadsheet masthead & inverted dossier card',
    description:
      'Editorial magazine typography pairing an oversized serif title with a dark inverted contact dossier card, numbered career entries, and clean two-column modules.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Editorial Lead',
  },
  {
    id: 'prism',
    name: 'Prism Modular',
    category: 'creative',
    tagline: 'Accent ribbon header & structured bento cards',
    description:
      'Startup-ready modular layout framing career achievements, project cards, and core competencies inside balanced hairline cards with high ATS readability.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Startup & Growth',
  },
  {
    id: 'prestige',
    name: 'Prestige Right-Rail',
    category: 'professional',
    tagline: 'White experience left & dark slate right rail',
    description:
      'Places experience and education front-and-center on a crisp white canvas while housing contact info, core skills, and languages in a dark right rail.',
    supportsPhotoByDefault: true,
    recommendedShape: 'square',
    badge: 'Executive Split',
  },
  {
    id: 'horizon',
    name: 'Horizon Banner',
    category: 'professional',
    tagline: 'Solid accent masthead & tinted left column',
    description:
      'Combines a full-bleed accent banner with right-aligned portrait, a softly tinted left summary and skills rail, and a clean experience column.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Corporate Split',
  },
  {
    id: 'meridian',
    name: 'Meridian Corporate',
    category: 'professional',
    tagline: 'Architectural dark header & clean single-column',
    description:
      'Dark slate corporate masthead over an airy single-column ATS body with hairline dividers, crisp date alignment, and zero visual noise.',
    supportsPhotoByDefault: false,
    recommendedShape: 'square',
    badge: 'ATS Executive',
  },
  {
    id: 'engage',
    name: 'Engage Ribbon',
    category: 'modern',
    tagline: 'Soft tinted section bars & 3-column skills',
    description:
      'Single-column parser-safe structure accented with soft-tinted section ribbons, subtle corner contour curves, and a crisp 3-column skills grid.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'ATS Friendly',
  },
  {
    id: 'apex',
    name: 'Apex Enterprise',
    category: 'modern',
    tagline: 'Crisp left column & saturated accent right rail',
    description:
      'High-visibility two-column layout showcasing work history on white paper alongside a saturated accent right rail for summary, contact, and skills.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Accent Right Rail',
  },
  {
    id: 'nova',
    name: 'Nova Framed',
    category: 'modern',
    tagline: 'Structured hairline modules in single-column flow',
    description:
      'Frames each resume section inside crisp 1px structural modules with clean vertical ATS reading order and a paired skills and languages footer.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Structured ATS',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Rail',
    category: 'creative',
    tagline: 'Deep charcoal left rail & subtle wave contours',
    description:
      'Bold dark left sidebar with accent-lit headings and skill chips paired against a crisp white experience column with subtle linework.',
    supportsPhotoByDefault: true,
    recommendedShape: 'circle',
    badge: 'High Contrast',
  },
  {
    id: 'verve',
    name: 'Verve Bold Rail',
    category: 'creative',
    tagline: 'Full-bleed color sidebar & visual proficiency bars',
    description:
      'Saturated accent left rail pairing summary, contact details, and clean skill bars with crisp reverse-chronological achievements on white.',
    supportsPhotoByDefault: true,
    recommendedShape: 'circle',
    badge: 'Studio Portfolio',
  },
  {
    id: 'noir',
    name: 'Noir Obsidian',
    category: 'creative',
    tagline: 'Full-page dark obsidian sheet for portfolio sharing',
    description:
      'Distinctive full-bleed dark slate resume sheet with luminous accent headings and two-column balance crafted for digital and portfolio sharing.',
    supportsPhotoByDefault: true,
    recommendedShape: 'rounded',
    badge: 'Dark Canvas',
  },
];
