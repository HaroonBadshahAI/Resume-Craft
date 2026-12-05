import React from 'react';
import { cn } from '../../lib/utils';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
}) => (
  <div
    className={cn(
      'py-8 px-4 text-center border border-dashed border-[#E5E7EB] dark:border-[#243049] rounded-xl space-y-2.5',
      className
    )}
  >
    <div
      aria-hidden="true"
      className="mx-auto w-10 h-10 rounded-lg bg-[#F3F4F0] dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049] flex items-center justify-center text-[#475569] dark:text-[#CBD5E1]"
    >
      {icon}
    </div>
    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
      {title}
    </p>
    {description && (
      <p className="text-xs text-[#475569] dark:text-[#CBD5E1] max-w-sm mx-auto leading-relaxed">
        {description}
      </p>
    )}
    {action && <div className="pt-1 flex justify-center">{action}</div>}
  </div>
);
