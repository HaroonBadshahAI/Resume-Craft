import React, { useState } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { calculateATSScore, ATSCriterionResult } from '../../lib/resume/ats-score';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';

export const ATSReadiness: React.FC = () => {
  const resume = useResumeStore((s) => s.resume);
  const [expanded, setExpanded] = useState(false);

  const report = calculateATSScore(resume);

  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (report.totalScore / 100) * circumference;

  const strokeColor =
    report.totalScore >= 85
      ? '#16A34A'
      : report.totalScore >= 60
        ? '#4F46E5'
        : '#D97706';

  const statusTextClass =
    report.totalScore >= 85
      ? 'text-emerald-700'
      : report.totalScore >= 60
        ? 'text-indigo-700'
        : 'text-amber-700';

  const scrollToEditorSection = (targetSectionId: string) => {
    const allTabsBtn = document.querySelector<HTMLButtonElement>(
      '[role="tablist"][aria-label="Resume editor sections"] button:first-child'
    );
    if (allTabsBtn && allTabsBtn.getAttribute('aria-selected') !== 'true') {
      allTabsBtn.click();
    }

    setTimeout(() => {
      const el = document.getElementById(targetSectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('ring-2', 'ring-slate-900');
        setTimeout(() => {
          el.classList.remove('ring-2', 'ring-slate-900');
        }, 1600);
      }
    }, 60);
  };

  const renderStatusIcon = (item: ATSCriterionResult) => {
    if (item.status === 'passed') {
      return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
    }
    if (item.status === 'partial') {
      return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />;
    }
    return <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />;
  };

  return (
    <div
      className="bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 transition-all shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      data-testid="ats-readiness-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Circular Progress + Unboxed Score & Status */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
            <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
              <circle
                cx="22"
                cy="22"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="3.75"
              />
              <circle
                cx="22"
                cy="22"
                r={radius}
                fill="none"
                stroke={strokeColor}
                strokeWidth="3.75"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 250ms ease' }}
              />
            </svg>
            <span
              className="absolute text-[11px] font-mono font-bold text-slate-950 tabular-nums"
              data-testid="ats-score-value"
            >
              {report.totalScore}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-xs font-bold text-slate-950">
                ATS Readiness
              </h3>
              <span aria-hidden="true" className="text-slate-300 text-xs">
                ·
              </span>
              <span
                data-testid="ats-rating-badge"
                className={`text-xs font-semibold ${statusTextClass}`}
              >
                {report.ratingLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 tabular-nums">
              {report.passedCount} of {report.totalCount} completeness checks met ({report.totalScore}/100)
            </p>
          </div>
        </div>

        {/* Right: Checklist Disclosure Button */}
        <button
          type="button"
          data-testid="ats-toggle-checklist"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          aria-expanded={expanded}
        >
          <span>{expanded ? 'Hide Checklist' : 'Checklist'}</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          )}
        </button>
      </div>

      {/* Unboxed Attention Strip or Complete Confirmation */}
      {report.missingCriticalFields.length > 0 ? (
        <div
          data-testid="ats-missing-fields"
          className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]"
        >
          <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Improve:</span>
          </span>
          {report.missingCriticalFields.map((item) => (
            <button
              key={item.id}
              type="button"
              data-testid={`ats-missing-pill-${item.id}`}
              onClick={() => scrollToEditorSection(item.targetSectionId)}
              title={item.suggestion}
              className={`inline-flex items-center gap-0.5 font-semibold underline-offset-2 hover:underline cursor-pointer ${
                item.status === 'missing' ? 'text-rose-600' : 'text-amber-700'
              }`}
            >
              <span>
                {item.status === 'missing' ? 'Add ' : ''}
                {item.shortName}
              </span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          ))}
        </div>
      ) : (
        <div
          data-testid="ats-all-complete-banner"
          className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>
            All critical ATS sections complete across contact, summary, experience, education, skills, and certifications.
          </span>
        </div>
      )}

      {/* Expandable 7-Point Detailed Checklist */}
      {expanded && (
        <div
          data-testid="ats-checklist-grid"
          className="mt-2.5 pt-2.5 border-t border-slate-100 grid grid-cols-1 xl:grid-cols-2 gap-2"
        >
          {report.criteria.map((item) => (
            <div
              key={item.id}
              data-testid={`ats-criterion-${item.id}`}
              data-passed={item.passed}
              className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                item.passed
                  ? 'bg-emerald-50/35 border-emerald-200/70'
                  : item.status === 'partial'
                    ? 'bg-amber-50/35 border-amber-200/70'
                    : 'bg-rose-50/30 border-rose-200/70'
              }`}
            >
              {renderStatusIcon(item)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {item.label}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                    {item.earnedPoints}/{item.maxPoints}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  {item.suggestion}
                </p>
                {!item.passed && (
                  <button
                    type="button"
                    data-testid={`ats-fix-btn-${item.id}`}
                    onClick={() => scrollToEditorSection(item.targetSectionId)}
                    className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                  >
                    <span>Jump to {item.shortName}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
