import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItemProps {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  onDismiss: (id: string) => void;
  className?: string;
}

export const ToastItem: React.FC<ToastItemProps> = ({
  id,
  type,
  title,
  description,
  onDismiss,
  className,
}) => (
  <div
    role="status"
    className={cn(
      'pointer-events-auto bg-[#FFFFFF] dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-xl shadow-lg p-3.5 flex items-start gap-3 transition-all',
      className
    )}
  >
    {type === 'success' && (
      <CheckCircle2
        aria-hidden="true"
        className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5"
      />
    )}
    {type === 'error' && (
      <AlertCircle
        aria-hidden="true"
        className="w-4 h-4 text-[#E03131] dark:text-[#FF6B6B] shrink-0 mt-0.5"
      />
    )}
    {type === 'info' && (
      <Info
        aria-hidden="true"
        className="w-4 h-4 text-[#3B5BDB] dark:text-[#748FFC] shrink-0 mt-0.5"
      />
    )}

    <div className="flex-1 min-w-0">
      <div className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
        {title}
      </div>
      {description && (
        <div className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 leading-snug">
          {description}
        </div>
      )}
    </div>

    <button
      type="button"
      onClick={() => onDismiss(id)}
      aria-label="Dismiss notification"
      className="h-7 w-7 -mr-1 -mt-1 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] transition-colors cursor-pointer shrink-0"
    >
      <X className="w-3.5 h-3.5" />
    </button>
  </div>
);

export const ToastContainer: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div
    aria-live="polite"
    className={cn(
      'fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none',
      className
    )}
    {...props}
  >
    {children}
  </div>
);
