import React, { useEffect } from 'react';
import { BRAND } from '../../config/brand';
import { SiteNavbar } from './SiteNavbar';
import { SiteFooter } from './SiteFooter';

interface SiteLayoutProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
}

export const SiteLayout: React.FC<SiteLayoutProps> = ({
  title,
  description,
  children,
}) => {
  useEffect(() => {
    const pageTitle = title ? `${title} | ${BRAND.name}` : BRAND.metaDefaults.title;
    const pageDesc = description || BRAND.metaDefaults.description;
    document.title = pageTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', pageDesc);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', pageTitle);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', pageDesc);
    }
  }, [title, description]);

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAFAF7] dark:bg-[#0B1020] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-150">
      <SiteNavbar />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
};
