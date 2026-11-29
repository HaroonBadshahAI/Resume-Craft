import React from 'react';
import {
  SocialPlatform,
  detectSocialPlatform,
  getSocialPlatformMeta,
} from '../../lib/resume/social-links';
import {
  Globe,
  Link2,
  BookOpen,
  Code2,
  Database,
  Instagram,
  Facebook,
  Youtube,
  Dribbble,
} from 'lucide-react';

interface SocialLinkIconProps {
  label?: string;
  url?: string;
  platform?: SocialPlatform;
  className?: string;
  style?: React.CSSProperties;
  'data-testid'?: string;
}

/**
 * Renders a recognizable vector icon for LinkedIn, GitHub, GitLab, X/Twitter,
 * YouTube, Dribbble, Behance, Medium, Stack Overflow, Kaggle, Instagram,
 * Facebook, Portfolio/Website, or generic custom links.
 */
export const SocialLinkIcon: React.FC<SocialLinkIconProps> = ({
  label,
  url,
  platform,
  className = 'w-3.5 h-3.5 shrink-0',
  style,
  'data-testid': testId,
}) => {
  const resolved = platform || detectSocialPlatform(label, url);
  const meta = getSocialPlatformMeta(resolved);

  const commonProps = {
    'data-social-icon': resolved,
    'data-testid': testId,
    'aria-label': meta.displayName,
    className,
    style,
  };

  switch (resolved) {
    case 'linkedin':
      return (
        <svg
          {...commonProps}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );

    case 'github':
      return (
        <svg
          {...commonProps}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );

    case 'gitlab':
      return (
        <svg
          {...commonProps}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m22 13.29-3.33-10a.42.42 0 0 0-.14-.18.38.38 0 0 0-.22-.11.39.39 0 0 0-.23.07.42.42 0 0 0-.14.18l-2.26 6.67H8.32L6.1 3.26a.42.42 0 0 0-.1-.18.38.38 0 0 0-.26-.08.39.39 0 0 0-.23.07.42.42 0 0 0-.14.18L2 13.29a.74.74 0 0 0 .27.83L12 21l9.69-6.88a.71.71 0 0 0 .31-.83Z" />
        </svg>
      );

    case 'twitter':
      return (
        <svg
          {...commonProps}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
          <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
        </svg>
      );

    case 'behance':
      return (
        <svg
          {...commonProps}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 18V6h4.5a3 3 0 0 1 0 6 3.5 3.5 0 0 1 0 6H3Z" />
          <path d="M3 12h4.5" />
          <path d="M14 15h7a3.5 3.5 0 1 0-3.5 3.5c1.5 0 2.7-.8 3.2-2" />
          <path d="M15 7h5" />
        </svg>
      );

    case 'youtube':
      return <Youtube {...commonProps} />;

    case 'dribbble':
      return <Dribbble {...commonProps} />;

    case 'medium':
      return <BookOpen {...commonProps} />;

    case 'instagram':
      return <Instagram {...commonProps} />;

    case 'facebook':
      return <Facebook {...commonProps} />;

    case 'stackoverflow':
      return <Code2 {...commonProps} />;

    case 'kaggle':
      return <Database {...commonProps} />;

    case 'portfolio':
      return <Globe {...commonProps} />;

    case 'other':
    default:
      return <Link2 {...commonProps} />;
  }
};
