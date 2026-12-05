import React, { useEffect, useRef, useState } from 'react';
import { ResumeData } from '../../lib/resume/types';
import { A4_HEIGHT_PX, A4_WIDTH_PX } from '../../lib/resume/pdf-export';
import { ResumeDocument } from './ResumeDocument';

interface ScaledResumeSheetProps {
  data: ResumeData;
  /** Maximum scale factor applied to the 794px A4 root width (defaults to 1) */
  maxScale?: number;
  /** Horizontal inset inside measured container in px (defaults to 0) */
  horizontalInsetPx?: number;
  /** Crops visible sheet height to a fraction of 1 A4 page (e.g. 0.78) or explicit px cap when desired */
  maxVisibleHeightPx?: number;
  /** Whether to show live A4 page-boundary lines */
  showPageGuides?: boolean;
  /** Adds subtle white fade at bottom edge when cropped */
  fadeBottom?: boolean;
  /** Optional className on outer frame */
  className?: string;
}

/**
 * Shared responsive ResizeObserver-backed A4 ResumeDocument viewport.
 * Eliminates duplicate scaling math and prevents horizontal overflow on narrow screens.
 */
export const ScaledResumeSheet: React.FC<ScaledResumeSheetProps> = ({
  data,
  maxScale = 1,
  horizontalInsetPx = 0,
  maxVisibleHeightPx,
  showPageGuides = false,
  fadeBottom = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const docRef = useRef<HTMLDivElement | null>(null);

  const [containerWidth, setContainerWidth] = useState<number>(
    Math.round(A4_WIDTH_PX * Math.min(maxScale, 0.6))
  );
  const [docHeight, setDocHeight] = useState<number>(A4_HEIGHT_PX);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(160, el.clientWidth - horizontalInsetPx);
      if (next > 0) setContainerWidth(next);
    };

    updateWidth();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateWidth)
        : null;
    observer?.observe(el);
    window.addEventListener('resize', updateWidth);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [horizontalInsetPx]);

  useEffect(() => {
    const docEl = docRef.current;
    if (!docEl) return;

    const measure = () => {
      setDocHeight(Math.max(A4_HEIGHT_PX, docEl.scrollHeight));
    };

    measure();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(docEl);
    return () => observer?.disconnect();
  }, [data]);

  const scale = Math.min(maxScale, Math.max(0.22, containerWidth / A4_WIDTH_PX));
  const scaledWidth = Math.round(A4_WIDTH_PX * scale);
  const naturalScaledHeight = Math.round(docHeight * scale);
  const frameHeight =
    typeof maxVisibleHeightPx === 'number'
      ? Math.min(naturalScaledHeight, maxVisibleHeightPx)
      : naturalScaledHeight;
  const pageCount = Math.max(1, Math.ceil((docHeight - 12) / A4_HEIGHT_PX));

  return (
    <div ref={containerRef} className={`w-full flex justify-center ${className}`}>
      <div
        className="relative bg-white overflow-hidden shrink-0"
        style={{
          width: `${scaledWidth}px`,
          height: `${frameHeight}px`,
        }}
      >
        <div
          className="origin-top-left pointer-events-none select-none bg-white"
          style={{
            width: `${A4_WIDTH_PX}px`,
            transform: `scale(${scale})`,
          }}
        >
          <ResumeDocument
            ref={docRef}
            data={data}
            showPageGuides={showPageGuides && pageCount > 1}
            pageCount={pageCount}
          />
        </div>

        {fadeBottom && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white via-white/85 to-transparent"
          />
        )}
      </div>
    </div>
  );
};
