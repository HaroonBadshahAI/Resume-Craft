import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Modal = Dialog.Root;
export const ModalTrigger = Dialog.Trigger;
export const ModalClose = Dialog.Close;

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

const MODAL_SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export interface ModalContentProps
  extends React.ComponentPropsWithoutRef<typeof Dialog.Content> {
  size?: ModalSize;
  hideCloseButton?: boolean;
  closeLabel?: string;
}

export const ModalContent = React.forwardRef<
  React.ComponentRef<typeof Dialog.Content>,
  ModalContentProps
>(
  (
    {
      size = 'md',
      hideCloseButton = false,
      closeLabel = 'Close dialog',
      className,
      children,
      ...props
    },
    ref
  ) => (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs" />
      <Dialog.Content
        ref={ref}
        className={cn(
          'fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] rounded-2xl bg-[#FFFFFF] dark:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] shadow-2xl p-6 focus:outline-none max-h-[calc(100dvh-2rem)] overflow-y-auto studio-scroll',
          MODAL_SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {children}
        {!hideCloseButton && (
          <Dialog.Close
            aria-label={closeLabel}
            className="absolute right-4 top-4 h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
          >
            <X className="w-4 h-4" />
          </Dialog.Close>
        )}
      </Dialog.Content>
    </Dialog.Portal>
  )
);

ModalContent.displayName = 'ModalContent';

export const ModalHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => <div className={cn('space-y-1.5 pr-8', className)} {...props} />;

export const ModalTitle = React.forwardRef<
  React.ComponentRef<typeof Dialog.Title>,
  React.ComponentPropsWithoutRef<typeof Dialog.Title>
>(({ className, ...props }, ref) => (
  <Dialog.Title
    ref={ref}
    className={cn(
      'font-display text-base sm:text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]',
      className
    )}
    {...props}
  />
));

ModalTitle.displayName = 'ModalTitle';

export const ModalDescription = React.forwardRef<
  React.ComponentRef<typeof Dialog.Description>,
  React.ComponentPropsWithoutRef<typeof Dialog.Description>
>(({ className, ...props }, ref) => (
  <Dialog.Description
    ref={ref}
    className={cn(
      'text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed',
      className
    )}
    {...props}
  />
));

ModalDescription.displayName = 'ModalDescription';

export const ModalFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    className={cn('flex flex-wrap items-center justify-end gap-2.5 pt-4', className)}
    {...props}
  />
);
