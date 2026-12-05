import React from 'react';
import { badgeVariants, type BadgeVariant } from './variants';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  icon,
  className,
  children,
  ...props
}) => (
  <span className={badgeVariants({ variant, className })} {...props}>
    {icon && <span className="inline-flex shrink-0">{icon}</span>}
    {children}
  </span>
);
