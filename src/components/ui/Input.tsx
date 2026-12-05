import React from 'react';
import { cn } from '../../lib/utils';
import { FIELD_BASE_CLASS } from './variants';

export interface FieldLabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {
  requiredMark?: boolean;
}

export const FieldLabel: React.FC<FieldLabelProps> = ({
  requiredMark,
  className,
  children,
  ...props
}) => (
  <label
    className={cn(
      'block text-xs font-medium text-[#475569] dark:text-[#CBD5E1]',
      className
    )}
    {...props}
  >
    {children}
    {requiredMark && (
      <span aria-hidden="true" className="text-[#E03131] dark:text-[#FF6B6B] ml-0.5">
        *
      </span>
    )}
  </label>
);

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  hint?: string;
  leadingIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ error, hint, leadingIcon, className, id, ...props }, ref) => {
    const messageId = id && (error || hint) ? `${id}-feedback` : undefined;

    return (
      <div className="space-y-1">
        <div className="relative">
          {leadingIcon && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 flex items-center"
            >
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={id}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={messageId}
            className={cn(
              FIELD_BASE_CLASS,
              leadingIcon && 'pl-9',
              error &&
                'border-[#E03131] dark:border-[#FF6B6B] focus:border-[#E03131] dark:focus:border-[#FF6B6B] focus:ring-[#E03131]/20 dark:focus:ring-[#FF6B6B]/25',
              className
            )}
            {...props}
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

Input.displayName = 'Input';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ error, hint, className, id, ...props }, ref) => {
    const messageId = id && (error || hint) ? `${id}-feedback` : undefined;

    return (
      <div className="space-y-1">
        <textarea
          ref={ref}
          id={id}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={messageId}
          className={cn(
            FIELD_BASE_CLASS,
            'resize-y',
            error &&
              'border-[#E03131] dark:border-[#FF6B6B] focus:border-[#E03131] dark:focus:border-[#FF6B6B] focus:ring-[#E03131]/20 dark:focus:ring-[#FF6B6B]/25',
            className
          )}
          {...props}
        />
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

Textarea.displayName = 'Textarea';
