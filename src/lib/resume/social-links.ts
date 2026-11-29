export type SocialPlatform =
  | 'linkedin'
  | 'github'
  | 'gitlab'
  | 'twitter'
  | 'youtube'
  | 'dribbble'
  | 'behance'
  | 'medium'
  | 'instagram'
  | 'facebook'
  | 'stackoverflow'
  | 'kaggle'
  | 'portfolio'
  | 'other';

export interface SocialPlatformMeta {
  id: SocialPlatform;
  displayName: string;
  placeholder: string;
}

export const QUICK_SOCIAL_LINK_PRESETS: Array<{
  platform: SocialPlatform;
  label: string;
  placeholder: string;
}> = [
  { platform: 'github', label: 'GitHub', placeholder: 'github.com/username' },
  {
    platform: 'linkedin',
    label: 'LinkedIn',
    placeholder: 'linkedin.com/in/username',
  },
  {
    platform: 'portfolio',
    label: 'Portfolio',
    placeholder: 'yourportfolio.dev',
  },
  { platform: 'behance', label: 'Behance', placeholder: 'behance.net/username' },
  { platform: 'medium', label: 'Medium', placeholder: 'medium.com/@username' },
  { platform: 'twitter', label: 'X / Twitter', placeholder: 'x.com/username' },
  {
    platform: 'youtube',
    label: 'YouTube',
    placeholder: 'youtube.com/@channel',
  },
  {
    platform: 'dribbble',
    label: 'Dribbble',
    placeholder: 'dribbble.com/username',
  },
];

const PLATFORM_META: Record<SocialPlatform, SocialPlatformMeta> = {
  linkedin: {
    id: 'linkedin',
    displayName: 'LinkedIn',
    placeholder: 'linkedin.com/in/username',
  },
  github: {
    id: 'github',
    displayName: 'GitHub',
    placeholder: 'github.com/username',
  },
  gitlab: {
    id: 'gitlab',
    displayName: 'GitLab',
    placeholder: 'gitlab.com/username',
  },
  twitter: {
    id: 'twitter',
    displayName: 'X / Twitter',
    placeholder: 'x.com/username',
  },
  youtube: {
    id: 'youtube',
    displayName: 'YouTube',
    placeholder: 'youtube.com/@channel',
  },
  dribbble: {
    id: 'dribbble',
    displayName: 'Dribbble',
    placeholder: 'dribbble.com/username',
  },
  behance: {
    id: 'behance',
    displayName: 'Behance',
    placeholder: 'behance.net/username',
  },
  medium: {
    id: 'medium',
    displayName: 'Medium / Blog',
    placeholder: 'medium.com/@username',
  },
  instagram: {
    id: 'instagram',
    displayName: 'Instagram',
    placeholder: 'instagram.com/username',
  },
  facebook: {
    id: 'facebook',
    displayName: 'Facebook',
    placeholder: 'facebook.com/username',
  },
  stackoverflow: {
    id: 'stackoverflow',
    displayName: 'Stack Overflow',
    placeholder: 'stackoverflow.com/users/id',
  },
  kaggle: {
    id: 'kaggle',
    displayName: 'Kaggle',
    placeholder: 'kaggle.com/username',
  },
  portfolio: {
    id: 'portfolio',
    displayName: 'Portfolio / Website',
    placeholder: 'yourportfolio.dev',
  },
  other: {
    id: 'other',
    displayName: 'Custom Link',
    placeholder: 'example.com/profile',
  },
};

/**
 * Detects the social media or portfolio platform from a link's label and/or URL.
 */
export function detectSocialPlatform(
  label?: string,
  url?: string
): SocialPlatform {
  const combined = `${(label || '').trim().toLowerCase()} ${(url || '').trim().toLowerCase()}`;

  if (combined.includes('linkedin') || combined.includes('lnkd.in')) {
    return 'linkedin';
  }
  if (
    combined.includes('github') ||
    combined.includes('gist.github') ||
    /\bgh\b/.test(combined)
  ) {
    return 'github';
  }
  if (combined.includes('gitlab')) {
    return 'gitlab';
  }
  if (
    combined.includes('twitter') ||
    combined.includes('x.com/') ||
    /\bx\b/.test((label || '').trim().toLowerCase())
  ) {
    return 'twitter';
  }
  if (combined.includes('youtube') || combined.includes('youtu.be')) {
    return 'youtube';
  }
  if (combined.includes('dribbble')) {
    return 'dribbble';
  }
  if (combined.includes('behance')) {
    return 'behance';
  }
  if (
    combined.includes('medium') ||
    combined.includes('substack') ||
    combined.includes('dev.to') ||
    combined.includes('hashnode') ||
    combined.includes('blog')
  ) {
    return 'medium';
  }
  if (combined.includes('instagram') || combined.includes('instagr.am')) {
    return 'instagram';
  }
  if (combined.includes('facebook') || combined.includes('fb.com')) {
    return 'facebook';
  }
  if (
    combined.includes('stackoverflow') ||
    combined.includes('stack overflow') ||
    combined.includes('stackexchange')
  ) {
    return 'stackoverflow';
  }
  if (combined.includes('kaggle')) {
    return 'kaggle';
  }
  if (
    combined.includes('portfolio') ||
    combined.includes('website') ||
    combined.includes('personal site') ||
    combined.includes('about.me')
  ) {
    return 'portfolio';
  }

  return 'other';
}

export function getSocialPlatformMeta(
  platform: SocialPlatform
): SocialPlatformMeta {
  return PLATFORM_META[platform] || PLATFORM_META.other;
}
