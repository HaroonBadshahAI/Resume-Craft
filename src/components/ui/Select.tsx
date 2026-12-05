import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FIELD_BASE_CLASS } from './variants';

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ error, hint, className, id, children, ...props }, ref) => {
    const messageId = id && (error || hint) ? `${id}-feedback` : undefined;

    return (
      <div className="space-y-1">
        <div className="relative">
          <select
            ref={ref}
            id={id}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={messageId}
            className={cn(
              FIELD_BASE_CLASS,
              'appearance-none pr-9 cursor-pointer',
              error &&
                'border-[#E03131] dark:border-[#FF6B6B] focus:border-[#E03131] dark:focus:border-[#FF6B6B] focus:ring-[#E03131]/20 dark:focus:ring-[#FF6B6B]/25',
              className
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3 top-1/2 -translate-y-1/2"
          />
        </div>
        {(error || hint) && (
          <p
            id={messageId}
            className={cn(
              'text-[11px] leading-snug',
              error
                ? 'text-[#E03131] dark:text-[#FF6B6B] font-medium'
                : 'text-[#475569] dark:text-[#CBD5E1]'
            )}
          >
            {error || hint}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
