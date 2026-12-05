export interface BrandNavLink {
  label: string;
  to: string;
}

export interface BrandFooterColumn {
  heading: string;
  links: BrandNavLink[];
}

export const BRAND = {
  name: 'ResumeCraft',
  tagline: 'Free ATS-ready resume builder that stays in your browser.',
  shortPromise: 'No signup. No payment. No watermark. 100% free.',
  privacyBadgeShort: 'Local browser storage',
  uiPolicyNote: '100% free open-source stack · Zero tracking cookies',
  storageNotice:
    'Your data is saved only on this device. Nothing is uploaded to any server.',
  domain: 'resumecraft.app',
  url: 'https://resume-craft-nine-beta.vercel.app',
  supportEmail: 'hello@resumecraft.app',
  socials: {
    github: 'https://github.com/resumecraft-app',
    x: 'https://x.com/resumecraftapp',
  },
  metaDefaults: {
    title: 'ResumeCraft — Free, Private ATS Resume Builder',
    description:
      'Build a recruiter-tested, ATS-friendly resume in minutes. 10 templates, live A4 preview, smart PDF/DOCX import, and instant vector PDF export. No signup. No watermark. 100% free.',
  },
  navLinks: [
    { label: 'Templates', to: '/templates' },
    { label: 'Examples', to: '/examples' },
    { label: 'Guides', to: '/guides' },
    { label: 'About', to: '/about' },
  ] as BrandNavLink[],
  footerColumns: [
    {
      heading: 'Product',
      links: [
        { label: 'Resume Builder', to: '/builder' },
        { label: 'Templates', to: '/templates' },
        { label: 'Resume Examples', to: '/examples' },
        { label: 'Live Preview', to: '/preview' },
      ],
    },
    {
      heading: 'Resources',
      links: [
        { label: 'Resume Guides', to: '/guides' },
        { label: 'ATS Resume Checklist', to: '/guides/how-to-pass-ats-screening' },
        { label: 'About ResumeCraft', to: '/about' },
        { label: 'Contact', to: '/contact' },
      ],
    },
    {
      heading: 'Privacy & Legal',
      links: [
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Terms of Use', to: '/terms' },
      ],
    },
  ] as BrandFooterColumn[],
} as const;

export const INK_AND_INDIGO_TOKENS = {
  light: {
    primary: '#3B5BDB',
    primaryHover: '#2F4AC0',
    success: '#12B886',
    highlight: '#F59F00',
    error: '#E03131',
    ink: '#0F172A',
    body: '#475569',
    bg: '#FAFAF7',
    surface: '#FFFFFF',
    border: '#E5E7EB',
  },
  dark: {
    primary: '#748FFC',
    primaryHover: '#91A7FF',
    success: '#38D9A9',
    highlight: '#FFC53D',
    error: '#FF6B6B',
    ink: '#F1F5F9',
    body: '#CBD5E1',
    bg: '#0B1020',
    surface: '#121A2E',
    border: '#243049',
  },
} as const;

export const CANONICAL_RESUME_SWATCHES = [
  '#1E3A8A',
  '#3B5BDB',
  '#0F766E',
  '#047857',
  '#1F2937',
  '#9F1239',
  '#475569',
  '#B45309',
] as const;
