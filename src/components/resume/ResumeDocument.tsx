import React, { forwardRef } from 'react';
import { ResumeData } from '../../lib/resume/types';
import { A4_WIDTH_PX, A4_HEIGHT_PX } from '../../lib/resume/pdf-export';
import { ModernTemplate } from './templates/ModernTemplate';
import { ClassicTemplate } from './templates/ClassicTemplate';
import { MinimalTemplate } from './templates/MinimalTemplate';
import { CreativeTemplate } from './templates/CreativeTemplate';
import { ExecutiveTemplate } from './templates/ExecutiveTemplate';
import { HarvardTemplate } from './templates/HarvardTemplate';
import { TechTemplate } from './templates/TechTemplate';
import { SwissTemplate } from './templates/SwissTemplate';
import { NordicTemplate } from './templates/NordicTemplate';
import { MetroTemplate } from './templates/MetroTemplate';
import { MonarchTemplate } from './templates/MonarchTemplate';
import { BerlinTemplate } from './templates/BerlinTemplate';
import { VanguardTemplate } from './templates/VanguardTemplate';
import { AtelierTemplate } from './templates/AtelierTemplate';
import { PrismTemplate } from './templates/PrismTemplate';
import { PrestigeTemplate } from './templates/PrestigeTemplate';
import { HorizonTemplate } from './templates/HorizonTemplate';
import { MeridianTemplate } from './templates/MeridianTemplate';
import { EngageTemplate } from './templates/EngageTemplate';
import { ApexTemplate } from './templates/ApexTemplate';
import { NovaTemplate } from './templates/NovaTemplate';
import { ObsidianTemplate } from './templates/ObsidianTemplate';
import { VerveTemplate } from './templates/VerveTemplate';
import { NoirTemplate } from './templates/NoirTemplate';

interface ResumeDocumentProps {
  data: ResumeData;
  showPageGuides?: boolean;
  pageCount?: number;
}

/**
 * Shared A4 ResumeDocument component used identically for:
 * 1. The live interactive preview (scaled via CSS transform wrapper)
 * 2. The off-screen unscaled A4 PDF export container
 */
export const ResumeDocument = forwardRef<HTMLDivElement, ResumeDocumentProps>(
  ({ data, showPageGuides = false, pageCount = 2 }, ref) => {
    const renderSelectedTemplate = () => {
      switch (data.selectedTemplate) {
        case 'modern':
          return <ModernTemplate data={data} />;
        case 'classic':
          return <ClassicTemplate data={data} />;
        case 'minimal':
          return <MinimalTemplate data={data} />;
        case 'creative':
          return <CreativeTemplate data={data} />;
        case 'executive':
          return <ExecutiveTemplate data={data} />;
        case 'harvard':
          return <HarvardTemplate data={data} />;
        case 'tech':
          return <TechTemplate data={data} />;
        case 'swiss':
          return <SwissTemplate data={data} />;
        case 'nordic':
          return <NordicTemplate data={data} />;
        case 'metro':
          return <MetroTemplate data={data} />;
        case 'monarch':
          return <MonarchTemplate data={data} />;
        case 'berlin':
          return <BerlinTemplate data={data} />;
        case 'vanguard':
          return <VanguardTemplate data={data} />;
        case 'atelier':
          return <AtelierTemplate data={data} />;
        case 'prism':
          return <PrismTemplate data={data} />;
        case 'prestige':
          return <PrestigeTemplate data={data} />;
        case 'horizon':
          return <HorizonTemplate data={data} />;
        case 'meridian':
          return <MeridianTemplate data={data} />;
        case 'engage':
          return <EngageTemplate data={data} />;
        case 'apex':
          return <ApexTemplate data={data} />;
        case 'nova':
          return <NovaTemplate data={data} />;
        case 'obsidian':
          return <ObsidianTemplate data={data} />;
        case 'verve':
          return <VerveTemplate data={data} />;
        case 'noir':
          return <NoirTemplate data={data} />;
        default:
          return <ModernTemplate data={data} />;
      }
    };

    const guidePages = showPageGuides
      ? Array.from({ length: Math.max(1, pageCount - 1) }, (_, idx) => idx + 1)
      : [];

    return (
      <div
        ref={ref}
        data-testid="resume-document"
        data-template={data.selectedTemplate}
        data-accent={data.accentColor}
        className="relative bg-white text-[#0F172A] shadow-none overflow-hidden"
        style={{
          width: `${A4_WIDTH_PX}px`,
          minHeight: `${A4_HEIGHT_PX}px`,
        }}
      >
        {renderSelectedTemplate()}

        {/* Optional visual page-break indicator lines in live preview when content exceeds 1 A4 page */}
        {guidePages.map((pageNumber) => (
          <div
            key={pageNumber}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 border-b-2 border-dashed border-indigo-400/50 flex justify-end pr-3"
            style={{ top: `${pageNumber * A4_HEIGHT_PX}px` }}
          >
            <span className="bg-indigo-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-t">
              Page {pageNumber} End (A4 Boundary)
            </span>
          </div>
        ))}
      </div>
    );
  }
);

ResumeDocument.displayName = 'ResumeDocument';
