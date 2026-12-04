import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { ThemePreference, useTheme } from '../../lib/theme';

interface ThemeToggleProps {
  variant?: 'cycle' | 'segmented';
  testId?: string;
}

const LABELS: Record<ThemePreference, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'cycle',
  testId = 'theme-toggle',
}) => {
  const { preference, resolvedTheme, setPreference, cyclePreference } = useTheme();

  if (variant === 'segmented') {
    const options: Array<{ id: ThemePreference; label: string; Icon: React.FC<{ className?: string }> }> = [
      { id: 'system', label: 'System', Icon: Monitor },
      { id: 'light', label: 'Light', Icon: Sun },
      { id: 'dark', label: 'Dark', Icon: Moon },
    ];

    return (
      <div
        role="group"
        aria-label="Color theme preference"
        data-testid={testId}
        className="inline-flex items-center p-0.5 rounded-lg bg-[#F3F4F0] dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049]"
      >
        {options.map(({ id, label, Icon }) => {
          const active = preference === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`${testId}-${id}`}
              aria-pressed={active}
              onClick={() => setPreference(id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC] ${
                active
                  ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                  : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const ActiveIcon =
    preference === 'system'
      ? Monitor
      : resolvedTheme === 'dark'
        ? Moon
        : Sun;

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={cyclePreference}
      aria-label={`Color theme: ${LABELS[preference]} (${resolvedTheme} active). Click to switch.`}
      title={`Theme: ${LABELS[preference]}`}
      className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] dark:border-[#243049] bg-white/80 dark:bg-[#121A2E]/80 text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC]"
    >
      <ActiveIcon className="w-4 h-4" />
    </button>
  );
};
