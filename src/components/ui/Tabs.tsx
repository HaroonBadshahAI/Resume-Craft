import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '../../lib/utils';

export const Tabs = TabsPrimitive.Root;

export type TabsVariant = 'segmented' | 'underline';

const TabsVariantContext = React.createContext<TabsVariant>('segmented');

export interface TabsListProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  variant?: TabsVariant;
}

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  TabsListProps
>(({ variant = 'segmented', className, ...props }, ref) => (
  <TabsVariantContext.Provider value={variant}>
    <TabsPrimitive.List
      ref={ref}
      className={cn(
        variant === 'segmented'
          ? 'inline-flex items-center p-0.5 rounded-lg bg-[#F3F4F0] dark:bg-[#0B1020] border border-[#E5E7EB] dark:border-[#243049] gap-0.5'
          : 'flex items-center gap-6 border-b border-[#E5E7EB] dark:border-[#243049] overflow-x-auto no-scrollbar',
        className
      )}
      {...props}
    />
  </TabsVariantContext.Provider>
));

TabsList.displayName = 'TabsList';

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => {
  const variant = React.useContext(TabsVariantContext);

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC] disabled:opacity-50 disabled:cursor-not-allowed',
        variant === 'segmented'
          ? 'h-8 px-3 rounded-md text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] data-[state=active]:bg-[#FFFFFF] dark:data-[state=active]:bg-[#18223A] data-[state=active]:text-[#0F172A] dark:data-[state=active]:text-[#F1F5F9] data-[state=active]:shadow-xs'
          : 'h-10 border-b-2 -mb-px border-transparent text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] data-[state=active]:border-[#3B5BDB] dark:data-[state=active]:border-[#748FFC] data-[state=active]:text-[#0F172A] dark:data-[state=active]:text-[#F1F5F9]',
        className
      )}
      {...props}
    />
  );
});

TabsTrigger.displayName = 'TabsTrigger';

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC] rounded-lg',
      className
    )}
    {...props}
  />
));

TabsContent.displayName = 'TabsContent';
