import React from 'react';
import { cn } from '../../lib/utils';

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => (
  <div
    aria-hidden="true"
    className={cn(
      'rounded-md bg-[#E5E7EB]/80 dark:bg-[#1E2949] animate-pulse motion-reduce:animate-none',
      className
    )}
    {...props}
  />
);

export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({
  lines = 3,
  className,
}) => (
  <div className={cn('space-y-2', className)} aria-hidden="true">
    {Array.from({ length: lines }).map((_, idx) => (
      <Skeleton
        key={idx}
        className={cn('h-3.5', idx === lines - 1 ? 'w-2/3' : 'w-full')}
      />
    ))}
  </div>
);

export const ResumeCardSkeleton: React.FC<{ className?: string }> = ({
  className,
}) => (
  <div
    aria-hidden="true"
    className={cn(
      'rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] p-4 space-y-4',
      className
    )}
  >
    <Skeleton className="h-52 w-full rounded-lg" />
    <div className="space-y-2">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-5 w-40" />
      <SkeletonText lines={2} />
    </div>
  </div>
);
