import React, { useMemo } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { calculateATSScore } from '../../lib/resume/ats-score';
import { ArrowRight, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

interface SidebarAtsWidgetProps {
  onOpenAtsCheck: () => void;
  onFocusSection?: (sectionId: string) => void;
}

export const SidebarAtsWidget: React.FC<SidebarAtsWidgetProps> = ({
  onOpenAtsCheck,
  onFocusSection,
}) => {
  const resume = useResumeStore((s) => s.resume);
  const report = useMemo(() => calculateATSScore(resume), [resume]);

  const topIssue = report.criticalIssues[0] || report.suggestionIssues[0] || null;
  const isCritical = topIssue?.impact === 'critical';

  const scoreAccentClass =
    report.totalScore >= 85
      ? 'text-[#12B886] dark:text-[#38D9A9]'
      : report.totalScore >= 60
        ? 'text-[#3B5BDB] dark:text-[#748FFC]'
        : 'text-[#F59F00] dark:text-[#FFC53D]';

  const barColor =
    report.totalScore >= 85
      ? '#12B886'
      : report.totalScore >= 60
        ? '#3B5BDB'
        : '#F59F00';

  return (
    <aside
      aria-label="ATS Readiness Score"
      data-testid="sidebar-ats-widget"
      className="bg-white dark:bg-[#121A2E] rounded-2xl border border-[#E5E7EB] dark:border-[#243049] p-4 sm:p-5 space-y-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#CBD5E1]">
              ATS Readiness Score
            </h2>
            <span
              data-testid="sidebar-ats-rating"
              className={`text-xs font-semibold ${scoreAccentClass}`}
            >
              {report.ratingLabel}
            </span>
          </div>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 tabular-nums">
            {report.passedCount} of {report.totalCount} core checks · {report.metrics.totalWords} words
          </p>
        </div>

        <div className="flex items-baseline gap-0.5 shrink-0">
          <span
            data-testid="sidebar-ats-score"
            className={`font-display text-2xl font-bold tabular-nums leading-none ${scoreAccentClass}`}
          >
            {report.totalScore}
          </span>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">/100</span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="h-1.5 w-full rounded-full bg-[#F3F4F0] dark:bg-[#18223A] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${report.totalScore}%`,
            backgroundColor: barColor,
          }}
        />
      </div>

      {/* 4-Pillar Compact Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
        {report.pillarScores.map((pillar) => (
          <div
            key={pillar.category}
            className="px-2.5 py-1.5 rounded-lg bg-[#FAFAF7] dark:bg-[#0B1020] border border-[#E5E7EB]/80 dark:border-[#243049]/80"
          >
            <div className="text-[11px] text-[#475569] dark:text-[#CBD5E1] truncate">
              {pillar.label}
            </div>
            <div className="font-mono text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              {pillar.earned}/{pillar.max}
            </div>
          </div>
        ))}
      </div>

      {/* Actionable Next Step or All-Clear Footer */}
      <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#243049] flex flex-wrap items-center justify-between gap-2">
        {topIssue ? (
          <button
            type="button"
            onClick={() =>
              topIssue.targetSectionId === 'design'
                ? onOpenAtsCheck()
                : onFocusSection?.(topIssue.targetSectionId)
            }
            className="flex-1 min-w-0 inline-flex items-center gap-1.5 text-left text-xs text-[#0F172A] dark:text-[#F1F5F9] hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors cursor-pointer"
          >
            {isCritical ? (
              <ShieldAlert className="w-3.5 h-3.5 text-[#E03131] dark:text-[#FF6B6B] shrink-0" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 text-[#F59F00] dark:text-[#FFC53D] shrink-0" />
            )}
            <span className="truncate font-medium">Next: {topIssue.title}</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#12B886] dark:text-[#38D9A9]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Keywords, verbs, and structure look strong.</span>
          </div>
        )}

        <button
          type="button"
          data-testid="sidebar-open-ats-btn"
          onClick={onOpenAtsCheck}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Full ATS Check</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
