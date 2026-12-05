import { cn } from '../../lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonVariantOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const BUTTON_VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020] shadow-[0_1px_2px_rgba(15,23,42,0.08)]',
  secondary:
    'bg-[#F3F4F0] hover:bg-[#E7E9E2] text-[#0F172A] dark:bg-[#18223A] dark:hover:bg-[#243049] dark:text-[#F1F5F9]',
  outline:
    'border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] hover:bg-[#FAFAF7] dark:hover:bg-[#18223A]',
  ghost:
    'bg-transparent text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A]',
  danger:
    'bg-[#E03131] hover:bg-[#C92A2A] text-white dark:bg-[#FF6B6B] dark:hover:bg-[#FF8787] dark:text-[#0B1020]',
};

const BUTTON_SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-xs sm:text-[13px] rounded-lg gap-1.5',
  lg: 'h-12 px-6 text-sm rounded-lg gap-2',
  icon: 'h-10 w-10 rounded-lg p-0',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonVariantOptions = {}): string {
  return cn(
    'inline-flex items-center justify-center font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC] focus-visible:ring-offset-[#FAFAF7] dark:focus-visible:ring-offset-[#0B1020]',
    BUTTON_VARIANT_STYLES[variant],
    BUTTON_SIZE_STYLES[size],
    className
  );
}

export type BadgeVariant =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'outline';

const BADGE_VARIANT_STYLES: Record<BadgeVariant, string> = {
  neutral:
    'bg-[#F3F4F0] dark:bg-[#18223A] text-[#475569] dark:text-[#CBD5E1] border border-[#E5E7EB] dark:border-[#243049]',
  accent:
    'bg-[#EEF2FF] dark:bg-[#1E2949] text-[#3B5BDB] dark:text-[#91A7FF] border border-[#3B5BDB]/20 dark:border-[#748FFC]/30',
  success:
    'bg-[#E6FCF5] dark:bg-[#0D2E29] text-[#099268] dark:text-[#38D9A9] border border-[#12B886]/25 dark:border-[#38D9A9]/30',
  warning:
    'bg-[#FFF9DB] dark:bg-[#2B220B] text-[#B45309] dark:text-[#FFC53D] border border-[#F59F00]/30 dark:border-[#FFC53D]/30',
  danger:
    'bg-[#FFF5F5] dark:bg-[#2F151B] text-[#C92A2A] dark:text-[#FF8787] border border-[#E03131]/25 dark:border-[#FF6B6B]/30',
  outline:
    'bg-transparent text-[#475569] dark:text-[#CBD5E1] border border-[#E5E7EB] dark:border-[#243049]',
};

export function badgeVariants({
  variant = 'neutral',
  className,
}: { variant?: BadgeVariant; className?: string } = {}): string {
  return cn(
    'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap shrink-0',
    BADGE_VARIANT_STYLES[variant],
    className
  );
}

export type CardVariant = 'default' | 'subtle' | 'interactive';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const CARD_VARIANT_STYLES: Record<CardVariant, string> = {
  default:
    'bg-[#FFFFFF] dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
  subtle:
    'bg-[#FAFAF7] dark:bg-[#0E1526] border border-[#E5E7EB] dark:border-[#243049]',
  interactive:
    'bg-[#FFFFFF] dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] hover:border-[#3B5BDB] dark:hover:border-[#748FFC] transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
};

const CARD_PADDING_STYLES: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function cardVariants({
  variant = 'default',
  padding = 'md',
  className,
}: {
  variant?: CardVariant;
  padding?: CardPadding;
  className?: string;
} = {}): string {
  return cn(
    'rounded-2xl',
    CARD_VARIANT_STYLES[variant],
    CARD_PADDING_STYLES[padding],
    className
  );
}

export const FIELD_BASE_CLASS =
  'w-full px-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#18223A] focus:bg-[#FFFFFF] dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] disabled:opacity-50 disabled:cursor-not-allowed transition-colors';
