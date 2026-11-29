import type { AccentColorOption } from './types';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number; // 0..360
  s: number; // 0..1
  l: number; // 0..1
}

/**
 * Checks whether a string is a valid 3-digit or 6-digit hex color (with optional leading #).
 */
export function isValidHexColor(input: string): boolean {
  if (typeof input !== 'string') return false;
  const trimmed = input.trim();
  return /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed);
}

/**
 * Normalizes a 3-digit or 6-digit hex color to uppercase #RRGGBB format.
 * Returns `fallback` when the input is invalid.
 */
export function normalizeHexColor(
  input: string,
  fallback = '#4F46E5'
): string {
  if (typeof input !== 'string') return fallback;
  const raw = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    const expanded = raw
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    return `#${raw.toUpperCase()}`;
  }
  return fallback;
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = normalizeHexColor(hex);
  const intVal = parseInt(normalized.slice(1), 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h = 0;
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
      break;
  }
  h *= 60;

  return { h, s, l };
}

export function hslToRgb(h: number, s: number, l: number): RgbColor {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const light = Math.max(0, Math.min(1, l));

  if (sat === 0) {
    const val = Math.round(light * 255);
    return { r: val, g: val, b: val };
  }

  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;

  const hueToChannel = (t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  const hk = hue / 360;
  return {
    r: Math.round(hueToChannel(hk + 1 / 3) * 255),
    g: Math.round(hueToChannel(hk) * 255),
    b: Math.round(hueToChannel(hk - 1 / 3) * 255),
  };
}

/**
 * Computes WCAG 2.1 relative luminance for a hex color.
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (channel: number) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Computes WCAG contrast ratio between two hex colors (1..21).
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Chooses crisp readable foreground text (#FFFFFF or #0F172A) for any solid background hex.
 */
export function getContrastTextColor(bgHex: string): '#FFFFFF' | '#0F172A' {
  const whiteContrast = getContrastRatio(bgHex, '#FFFFFF');
  const slateContrast = getContrastRatio(bgHex, '#0F172A');
  return whiteContrast >= slateContrast ? '#FFFFFF' : '#0F172A';
}

/**
 * Returns subtle muted foreground RGBA suitable over `bgHex`.
 */
export function getMutedOnColor(bgHex: string, opacity = 0.82): string {
  const fg = getContrastTextColor(bgHex);
  return fg === '#FFFFFF'
    ? `rgba(255, 255, 255, ${opacity})`
    : `rgba(15, 23, 42, ${Math.max(0.7, opacity)})`;
}

/**
 * Linearly mixes two hex colors: weightA = 1 -> hexA, weightA = 0 -> hexB.
 */
export function mixHexColors(
  hexA: string,
  hexB: string,
  weightA: number
): string {
  const w = Math.max(0, Math.min(1, weightA));
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex(
    a.r * w + b.r * (1 - w),
    a.g * w + b.g * (1 - w),
    a.b * w + b.b * (1 - w)
  );
}

/**
 * Ensures an accent color used as text on white resume paper achieves readable contrast (>= minContrast).
 * Preserves the exact hue while stepping lightness down only when needed (e.g., bright yellow/cyan).
 */
export function ensureReadableOnWhite(
  hex: string,
  minContrast = 4.2
): string {
  const normalized = normalizeHexColor(hex);
  if (getContrastRatio(normalized, '#FFFFFF') >= minContrast) {
    return normalized;
  }

  const { r, g, b } = hexToRgb(normalized);
  const hsl = rgbToHsl(r, g, b);

  let low = 0.08;
  let high = hsl.l;
  let bestHex = normalized;

  for (let i = 0; i < 16; i++) {
    const mid = (low + high) / 2;
    const candidateRgb = hslToRgb(hsl.h, Math.min(0.9, Math.max(hsl.s, 0.2)), mid);
    const candidateHex = rgbToHex(candidateRgb.r, candidateRgb.g, candidateRgb.b);
    if (getContrastRatio(candidateHex, '#FFFFFF') >= minContrast) {
      bestHex = candidateHex;
      low = mid;
    } else {
      high = mid;
    }
  }

  return bestHex;
}

/**
 * Generates a rich dark sidebar color harmonized with any custom accent hue.
 */
export function deriveSidebarBg(hex: string): string {
  const normalized = normalizeHexColor(hex);
  const { r, g, b } = hexToRgb(normalized);
  const hsl = rgbToHsl(r, g, b);

  if (hsl.s < 0.09) {
    return '#0F172A';
  }

  const darkRgb = hslToRgb(
    hsl.h,
    Math.max(0.42, Math.min(0.76, hsl.s)),
    0.15
  );
  return rgbToHex(darkRgb.r, darkRgb.g, darkRgb.b);
}

/**
 * Preset color options + algorithmic palette generator for arbitrary custom hex colors.
 */
export function deriveAccentPalette(
  hexInput: string,
  presets: AccentColorOption[]
): AccentColorOption {
  const normalized = normalizeHexColor(hexInput, presets[0]?.hex || '#4F46E5');
  const matched = presets.find(
    (c) => c.hex.toUpperCase() === normalized.toUpperCase()
  );
  if (matched) {
    return matched;
  }

  const textHex = ensureReadableOnWhite(normalized, 4.2);
  const secondaryHex = ensureReadableOnWhite(mixHexColors(normalized, '#0F172A', 0.65), 6.2);
  const lightBg = mixHexColors(normalized, '#FFFFFF', 0.08);
  const borderHex = mixHexColors(normalized, '#FFFFFF', 0.28);
  const sidebarBg = deriveSidebarBg(normalized);
  const onAccentText = getContrastTextColor(normalized);

  return {
    id: `custom-${normalized.slice(1).toLowerCase()}`,
    name: normalized,
    hex: normalized,
    secondaryHex,
    lightBg,
    borderHex,
    sidebarBg,
    onAccentText,
    textHex,
  };
}
