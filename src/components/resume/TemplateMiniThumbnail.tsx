import React, { useMemo } from 'react';
import { AccentColorHex, ResumeData, TemplateId } from '../../lib/resume/types';
import { SAMPLE_RESUME_DATA } from '../../lib/resume/sample-data';
import { ScaledResumeSheet } from './ScaledResumeSheet';

interface TemplateMiniThumbnailProps {
  id: TemplateId;
  accentColor: AccentColorHex;
  compact?: boolean;
  previewData?: ResumeData;
}

/**
 * Real scaled live A4 resume preview card for every template in the Studio & Gallery.
 */
export const TemplateMiniThumbnail: React.FC<TemplateMiniThumbnailProps> = React.memo(
  ({ id, accentColor, compact = false, previewData }) => {
    const baseData = useMemo<ResumeData>(() => {
      const source = previewData || SAMPLE_RESUME_DATA;
      const hasContent =
        Boolean(source.personal.fullName.trim()) ||
        source.experience.some((e) => e.jobTitle.trim() || e.company.trim());
      return hasContent ? source : SAMPLE_RESUME_DATA;
    }, [previewData]);

    const specimenData = useMemo<ResumeData>(
      () => ({
        ...baseData,
        selectedTemplate: id,
        accentColor,
      }),
      [baseData, id, accentColor]
    );

    const frameHeightClass = compact ? 'h-[154px]' : 'h-[214px]';
    const maxScale = compact ? 0.25 : 0.34;
    const maxVisibleHeightPx = compact ? 140 : 198;

    return (
      <div
        data-testid={`template-preview-thumb-${id}`}
        className={`w-full ${frameHeightClass} rounded-lg border border-[#E5E7EB] dark:border-[#243049] atelier-drafting-grid px-2.5 pt-3 pb-0 overflow-hidden flex items-start justify-center`}
      >
        <ScaledResumeSheet
          data={specimenData}
          maxScale={maxScale}
          maxVisibleHeightPx={maxVisibleHeightPx}
          fadeBottom={id !== 'noir'}
          className="drop-shadow-[0_8px_18px_rgba(0,0,0,0.38)]"
        />
      </div>
    );
  }
);

TemplateMiniThumbnail.displayName = 'TemplateMiniThumbnail';
