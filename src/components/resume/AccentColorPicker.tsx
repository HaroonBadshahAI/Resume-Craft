import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Palette, Shuffle } from 'lucide-react';
import { ACCENT_COLORS } from '../../lib/resume/types';
import { getAccentPalette } from '../../lib/resume/sample-data';
import {
  getContrastTextColor,
  isValidHexColor,
  normalizeHexColor,
} from '../../lib/resume/color-utils';
import { useResumeStore } from '../../lib/resume/store';

interface AccentColorPickerProps {
  compact?: boolean;
  align?: 'left' | 'right';
  triggerTestId?: string;
}

const QUICK_PRESET_IDS = ['indigo', 'cobalt', 'teal', 'emerald', 'burgundy'];

const SHUFFLE_COLORS = [
  '#4F46E5',
  '#2563EB',
  '#0D9488',
  '#059669',
  '#15803D',
  '#334155',
  '#9F1239',
  '#DC2626',
  '#C2410C',
  '#B45309',
  '#7C3AED',
  '#DB2777',
  '#0284C7',
  '#0F766E',
  '#4338CA',
];

const POPOVER_WIDTH = 304;
const POPOVER_EST_HEIGHT = 285;

export const AccentColorPicker: React.FC<AccentColorPickerProps> = ({
  compact = false,
  align = 'right',
  triggerTestId = 'accent-color-picker-trigger',
}) => {
  const resumeAccent = useResumeStore((s) => s.resume.accentColor);
  const setAccentColor = useResumeStore((s) => s.setAccentColor);

  const [isOpen, setIsOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(resumeAccent);
  const [hexError, setHexError] = useState('');
  const [popoverCoords, setPopoverCoords] = useState<{
    top: number;
    left: number;
  }>({ top: 64, left: 16 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHexDraft(resumeAccent);
    setHexError('');
  }, [resumeAccent]);

  const updatePopoverPosition = useCallback(() => {
    if (!containerRef.current || typeof window === 'undefined') return;
    const rect = containerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const margin = 12;
    const effectiveWidth = Math.min(POPOVER_WIDTH, viewportWidth - margin * 2);

    const preferredLeft =
      align === 'right' ? rect.right - effectiveWidth : rect.left;
    const clampedLeft = Math.max(
      margin,
      Math.min(viewportWidth - effectiveWidth - margin, preferredLeft)
    );
    const clampedTop = Math.max(
      margin,
      Math.min(window.innerHeight - POPOVER_EST_HEIGHT, rect.bottom + 8)
    );

    setPopoverCoords({ top: clampedTop, left: clampedLeft });
  }, [align]);

  useEffect(() => {
    if (!isOpen) return;

    updatePopoverPosition();

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inContainer = containerRef.current?.contains(target);
      const inPopover = popoverRef.current?.contains(target);
      if (!inContainer && !inPopover) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleReposition = () => {
      updatePopoverPosition();
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [isOpen, updatePopoverPosition]);

  const activePalette = getAccentPalette(resumeAccent);
  const isCustomColor = !ACCENT_COLORS.some(
    (c) => c.hex.toUpperCase() === activePalette.hex.toUpperCase()
  );

  const quickPresets = ACCENT_COLORS.filter((c) =>
    QUICK_PRESET_IDS.includes(c.id)
  );

  const handleHexInputChange = (raw: string) => {
    setHexDraft(raw);
    const cleaned = raw.trim();
    if (!cleaned) {
      setHexError('Enter a 3- or 6-digit hex code');
      return;
    }
    if (isValidHexColor(cleaned)) {
      setHexError('');
      setAccentColor(normalizeHexColor(cleaned));
    } else {
      setHexError('Use #RGB or #RRGGBB (e.g. #FF4F17)');
    }
  };

  const handleShuffleColor = () => {
    const candidates = SHUFFLE_COLORS.filter(
      (hex) => hex.toUpperCase() !== activePalette.hex.toUpperCase()
    );
    const pick =
      candidates[Math.floor(Math.random() * candidates.length)] || '#2563EB';
    setAccentColor(pick);
  };

  const popoverPanel =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Resume Accent Color Picker"
            data-testid="accent-color-popover"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              top: `${popoverCoords.top}px`,
              left: `${popoverCoords.left}px`,
              width: `min(${POPOVER_WIDTH}px, calc(100vw - 24px))`,
            }}
            className="fixed z-[70] rounded-xl bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] shadow-[0_20px_50px_-12px_rgba(15,23,42,0.35)] p-4 space-y-3.5"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  Resume Accent Color
                </h3>
                <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                  Updates headers, dividers &amp; accents live
                </p>
              </div>
              <button
                type="button"
                data-testid="random-accent-color-button"
                onClick={handleShuffleColor}
                title="Try a curated designer color"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] bg-slate-100 dark:bg-[#18223A] hover:bg-slate-200 dark:hover:bg-[#243049] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3 h-3" />
                <span>Shuffle</span>
              </button>
            </div>

            {/* 12 Curated Designer Swatches */}
            <div className="space-y-1.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Designer Presets
              </div>
              <div className="grid grid-cols-6 gap-2">
                {ACCENT_COLORS.map((color) => {
                  const isSelected =
                    activePalette.hex.toUpperCase() === color.hex.toUpperCase();
                  return (
                    <button
                      key={color.id}
                      type="button"
                      data-testid={`preset-color-${color.id}`}
                      onClick={() => setAccentColor(color.hex)}
                      title={`${color.name} (${color.hex})`}
                      aria-label={`${color.name} ${color.hex}`}
                      aria-pressed={isSelected}
                      className={`w-9 h-8 rounded-lg flex items-center justify-center transition-transform cursor-pointer border ${
                        isSelected
                          ? 'scale-105 ring-2 ring-offset-1 ring-slate-900 dark:ring-[#F1F5F9] dark:ring-offset-[#121A2E] border-slate-900/20'
                          : 'border-black/10 dark:border-white/15 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    >
                      {isSelected && (
                        <Check
                          className="w-4 h-4 stroke-[2.75]"
                          style={{ color: getContrastTextColor(color.hex) }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Color Wheel + Hex Input */}
            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#243049] space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="custom-hex-color-input"
                  className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Custom Color Picker
                </label>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/10 dark:border-white/20"
                    style={{ backgroundColor: activePalette.hex }}
                  />
                  <span>
                    {activePalette.name === activePalette.hex
                      ? 'Custom Hex'
                      : activePalette.name}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label
                  className="relative w-10 h-9 rounded-lg border border-slate-300 dark:border-[#243049] overflow-hidden cursor-pointer shrink-0 shadow-2xs flex items-center justify-center"
                  title="Open native color spectrum picker"
                  style={{ backgroundColor: activePalette.hex }}
                >
                  <input
                    type="color"
                    aria-label="Custom color spectrum picker"
                    data-testid="custom-color-input"
                    value={activePalette.hex}
                    onInput={(e) =>
                      setAccentColor((e.target as HTMLInputElement).value)
                    }
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </label>

                <div className="flex-1">
                  <input
                    id="custom-hex-color-input"
                    type="text"
                    data-testid="custom-hex-input"
                    value={hexDraft}
                    onChange={(e) => handleHexInputChange(e.target.value)}
                    placeholder="#4F46E5"
                    spellCheck={false}
                    maxLength={7}
                    className="w-full h-9 px-2.5 text-xs font-mono uppercase rounded-lg border border-slate-300 dark:border-[#243049] bg-slate-50 dark:bg-[#0B1020] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] focus:bg-white dark:focus:bg-[#121A2E]"
                  />
                </div>
              </div>

              {hexError && (
                <p className="text-[11px] font-medium text-[#E03131] dark:text-[#FF6B6B]">
                  {hexError}
                </p>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div
      ref={containerRef}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className="relative shrink-0"
    >
      <div
        className={`flex items-center gap-1.5 bg-white dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] hover:border-slate-300 dark:hover:border-slate-500 rounded-lg transition-colors shadow-2xs shrink-0 ${
          compact ? 'h-8 px-2' : 'h-9 px-2.5'
        }`}
        role="group"
        aria-label="Accent color selector"
      >
        {/* Quick Preset Dots */}
        {(compact ? quickPresets.slice(0, 3) : quickPresets).map((color) => {
          const isSelected =
            activePalette.hex.toUpperCase() === color.hex.toUpperCase();
          return (
            <button
              key={color.id}
              type="button"
              onClick={() => setAccentColor(color.hex)}
              title={`${color.name} (${color.hex})`}
              aria-label={`Accent color ${color.name}`}
              aria-pressed={isSelected}
              className={`rounded-full flex items-center justify-center transition-transform duration-150 cursor-pointer shrink-0 ${
                compact ? 'w-3.5 h-3.5' : 'w-4 h-4'
              } ${
                isSelected
                  ? 'scale-110 ring-2 ring-offset-1 ring-slate-900/60 dark:ring-[#F1F5F9] dark:ring-offset-[#121A2E]'
                  : 'hover:scale-110'
              }`}
              style={{ backgroundColor: color.hex }}
            >
              {isSelected && (
                <Check
                  className="w-2.5 h-2.5 stroke-[3]"
                  style={{ color: getContrastTextColor(color.hex) }}
                />
              )}
            </button>
          );
        })}

        {/* Active custom color dot indicator when using any non-quick color */}
        {isCustomColor && (
          <span
            title={`Active accent color (${activePalette.hex})`}
            className={`rounded-full ring-2 ring-offset-1 ring-slate-900/60 dark:ring-[#F1F5F9] dark:ring-offset-[#121A2E] shrink-0 ${
              compact ? 'w-3.5 h-3.5' : 'w-4 h-4'
            }`}
            style={{ backgroundColor: activePalette.hex }}
          />
        )}

        <span
          aria-hidden="true"
          className="h-4 w-[1px] bg-slate-200 dark:bg-[#243049] mx-0.5 shrink-0"
        />

        {/* Custom Color Picker Trigger */}
        <button
          type="button"
          data-testid={triggerTestId}
          aria-label="Open 12 Designer Colors & Custom Color Picker"
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          onClick={() => setIsOpen((prev) => !prev)}
          title="Open 12 Designer Colors & Custom Color Picker"
          className="inline-flex items-center gap-1.5 px-1.5 py-1 rounded-md text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-slate-100/90 dark:hover:bg-[#18223A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Palette className="w-3.5 h-3.5 text-slate-600 dark:text-[#CBD5E1] shrink-0" />
          <span className={compact ? 'sr-only' : 'hidden xl:inline'}>
            {isCustomColor ? activePalette.hex : 'Color'}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {popoverPanel}
    </div>
  );
};
