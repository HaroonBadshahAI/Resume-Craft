import React from 'react';
import { cn } from '../../lib/utils';

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  as?: 'h1' | 'h2' | 'h3';
  description?: string;
  align?: 'left' | 'center';
  action?: React.ReactNode;
  meta?: React.ReactNode;
  divider?: boolean;
  id?: string;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  as = 'h2',
  description,
  align = 'left',
  action,
  meta,
  divider = false,
  id,
  className,
}) => {
  const HeadingTag = as;
  const isCentered = align === 'center';

  return (
    <header
      className={cn(
        'flex flex-col gap-4',
        !isCentered && (action || meta) && 'md:flex-row md:items-end justify-between gap-6',
        isCentered && 'items-center text-center mx-auto max-w-2xl',
        divider && 'pb-8 border-b border-[#E5E7EB] dark:border-[#243049]',
        className
      )}
    >
      <div className={cn('space-y-2', !isCentered && 'max-w-2xl')}>
        {eyebrow && (
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            {eyebrow}
          </p>
        )}

        <HeadingTag
          id={id}
          className={cn(
            'font-display font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]',
            as === 'h1'
              ? 'text-3xl sm:text-5xl leading-[1.08]'
              : as === 'h2'
                ? 'text-2xl sm:text-3xl leading-[1.15]'
                : 'text-lg sm:text-xl leading-snug'
          )}
        >
          {title}
        </HeadingTag>

        {description && (
          <p
            className={cn(
              'text-[#475569] dark:text-[#CBD5E1] leading-relaxed',
              as === 'h1' ? 'text-sm sm:text-base' : 'text-sm'
            )}
          >
            {description}
          </p>
        )}
      </div>

      {(action || meta) && (
        <div className={cn('shrink-0 flex flex-wrap items-center gap-3', isCentered && 'justify-center')}>
          {meta && (
            <div className="font-mono text-xs text-[#475569] dark:text-[#CBD5E1] tabular-nums">
              {meta}
            </div>
          )}
          {action}
        </div>
      )}
    </header>
  );
};
