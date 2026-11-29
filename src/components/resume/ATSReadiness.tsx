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

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (report.totalScore / 100) * circumference;

  const strokeColor =
    report.totalScore >= 85
      ? '#16A34A'
      : report.totalScore >= 60
        ? '#4F46E5'
        : '#D97706';

  const statusTextColor =
    report.totalScore >= 85
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : report.totalScore >= 60
        ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
        : 'text-amber-700 bg-amber-50 border-amber-200';

  const scrollToEditorSection = (targetSectionId: string) => {
    // Ensure All Sections tab is active if needed, then scroll target card into view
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
        el.classList.add('ring-2', 'ring-indigo-600');
        setTimeout(() => {
          el.classList.remove('ring-2', 'ring-indigo-600');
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
      className="bg-white border border-slate-200 rounded-xl px-4 py-3 transition-all shadow-2xs"
      data-testid="ats-readiness-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Circular Progress + Score + Missing Summary */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="4.5"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke={strokeColor}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 250ms ease' }}
              />
            </svg>
            <span
              className="absolute text-xs font-bold text-slate-900 tabular-nums"
              data-testid="ats-score-value"
            >
              {report.totalScore}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                ATS Readiness
              </h3>
              <span
                data-testid="ats-rating-badge"
                className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${statusTextColor}`}
              >
                {report.ratingLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {report.passedCount} of {report.totalCount} completeness checks met ({report.totalScore}/100)
            </p>
          </div>
        </div>

        {/* Right: Toggle Checklist Button */}
        <button
          type="button"
          data-testid="ats-toggle-checklist"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          aria-expanded={expanded}
        >
          <span>{expanded ? 'Hide Checklist' : 'View Checklist'}</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Missing Critical Fields Alert Bar (or Complete Confirmation) */}
      {report.missingCriticalFields.length > 0 ? (
        <div
          data-testid="ats-missing-fields"
          className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5"
        >
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 mr-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Needs Attention:</span>
          </span>
          {report.missingCriticalFields.map((item) => (
            <button
              key={item.id}
              type="button"
              data-testid={`ats-missing-pill-${item.id}`}
              onClick={() => scrollToEditorSection(item.targetSectionId)}
              title={item.suggestion}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                item.status === 'missing'
                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <span>
                {item.status === 'missing' ? 'Missing: ' : 'Improve: '}
                {item.shortName}
              </span>
              <ArrowUpRight className="w-3 h-3 opacity-75" />
            </button>
          ))}
        </div>
      ) : (
        <div
          data-testid="ats-all-complete-banner"
          className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>
            All critical ATS sections complete: Contact, Professional Summary, Skills, Experience, Education & Certifications.
          </span>
        </div>
      )}

      {/* Expandable 7-Point Detailed Checklist */}
      {expanded && (
        <div
          data-testid="ats-checklist-grid"
          className="mt-3.5 pt-3.5 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-2.5"
        >
          {report.criteria.map((item) => (
            <div
              key={item.id}
              data-testid={`ats-criterion-${item.id}`}
              data-passed={item.passed}
              className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                item.passed
                  ? 'bg-emerald-50/40 border-emerald-200/80'
                  : item.status === 'partial'
                    ? 'bg-amber-50/40 border-amber-200/80'
                    : 'bg-rose-50/30 border-rose-200/80'
              }`}
            >
              {renderStatusIcon(item)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-semibold ${
                      item.passed ? 'text-slate-900' : 'text-slate-800'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                    {item.earnedPoints}/{item.maxPoints} pts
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
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                  >
                    <span>Fix {item.shortName}</span>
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
