import React, { useMemo, useState } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import {
  ATSCategory,
  ATSCriterionResult,
  analyzeJobDescriptionMatch,
  calculateATSScore,
} from '../../lib/resume/ats-score';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  FileSearch,
  PanelLeftClose,
  Plus,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

type AuditFilter = 'all' | 'attention' | 'passed';

const CATEGORY_LABELS: Record<ATSCategory, string> = {
  identity: 'Identity',
  experience: 'Experience',
  qualifications: 'Skills',
  credentials: 'Credentials',
};

interface ATSReadinessProps {
  onNavigateToSection?: (targetSectionId: string) => void;
  onNavigateToDesign?: () => void;
  onCollapseSidebar?: () => void;
}

export const ATSReadiness: React.FC<ATSReadinessProps> = ({
  onNavigateToSection,
  onNavigateToDesign,
  onCollapseSidebar,
}) => {
  const resume = useResumeStore((s) => s.resume);
  const addSkill = useResumeStore((s) => s.addSkill);
  const addToast = useResumeStore((s) => s.addToast);

  const [auditFilter, setAuditFilter] = useState<AuditFilter>('all');
  const [jobDescription, setJobDescription] = useState('');

  const report = useMemo(() => calculateATSScore(resume), [resume]);
  const keywordMatch = useMemo(
    () => analyzeJobDescriptionMatch(resume, jobDescription),
    [resume, jobDescription]
  );

  const radius = 30;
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

  const handleNavigate = (targetSectionId: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(targetSectionId);
      return;
    }
    const el = document.getElementById(targetSectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddKeywordSkill = (keyword: string) => {
    const added = addSkill(keyword);
    if (added) {
      addToast({
        type: 'success',
        title: `Added "${keyword}" to Skills`,
        description: 'Your resume skills and ATS keyword coverage updated live.',
      });
    }
  };

  const priorityFixes = [...report.missingCriticalFields].sort(
    (a, b) => b.maxPoints - b.earnedPoints - (a.maxPoints - a.earnedPoints)
  );

  const filteredCriteria = report.criteria.filter((item) => {
    if (auditFilter === 'attention') return !item.passed;
    if (auditFilter === 'passed') return item.passed;
    return true;
  });

  const renderStatusIcon = (item: ATSCriterionResult) => {
    if (item.status === 'passed') {
      return (
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
      );
    }
    if (item.status === 'partial') {
      return (
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
      );
    }
    return <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />;
  };

  return (
    <div
      data-testid="ats-readiness-panel"
      className="relative min-h-0 flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden"
    >
      {/* Sticky Studio Sub-Header (Desktop) */}
      <div className="hidden lg:flex lg:sticky lg:top-0 z-10 h-11 px-4 lg:px-5 bg-white border-b border-slate-200/90 items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-xs font-bold text-slate-950 tracking-tight truncate">
            ATS Readiness
          </h2>
          <span aria-hidden="true" className="text-slate-300 text-xs">
            ·
          </span>
          <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
            {report.passedCount}/{report.totalCount} checks
          </span>
        </div>

        {onCollapseSidebar && (
          <button
            type="button"
            data-testid="collapse-editor-btn"
            onClick={onCollapseSidebar}
            title="Collapse studio sidebar"
            aria-label="Collapse studio sidebar"
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-950 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
            <span>Hide</span>
          </button>
        )}
      </div>

      {/* Scrollable ATS Analyzer Workspace */}
      <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain studio-scroll p-4 sm:p-5 space-y-5">
        {/* 1. EXECUTIVE SCORE SUMMARY */}
        <section
          aria-labelledby="ats-overview-heading"
          className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative w-[76px] h-[76px] flex items-center justify-center shrink-0">
                <svg className="w-[76px] h-[76px] -rotate-90" viewBox="0 0 72 72">
                  <circle
                    cx="36"
                    cy="36"
                    r={radius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="5.5"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r={radius}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    style={{ transition: 'stroke-dashoffset 250ms ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className="text-xl font-display font-bold text-slate-950 tabular-nums leading-none"
                    data-testid="ats-score-value"
                  >
                    {report.totalScore}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 tabular-nums mt-0.5">
                    /100
                  </span>
                </div>
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    id="ats-overview-heading"
                    className="text-[15px] font-bold text-slate-950 tracking-tight"
                  >
                    Score Overview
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
                <p className="text-xs text-slate-600 leading-relaxed">
                  {report.passedCount} of {report.totalCount} core ATS completeness checks met across contact, summary, experience, skills, education, and credentials.
                </p>
              </div>
            </div>
          </div>

          {/* 4-Metric Factual Telemetry Strip */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-[11px] font-medium text-slate-500">
                Total Words
              </div>
              <div className="text-sm font-mono font-bold text-slate-950 tabular-nums mt-0.5">
                {report.metrics.totalWords}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-500">
                Summary Length
              </div>
              <div className="text-sm font-mono font-bold text-slate-950 tabular-nums mt-0.5">
                {report.metrics.summaryWords} words
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-500">
                Action Verbs
              </div>
              <div className="text-sm font-mono font-bold text-slate-950 tabular-nums mt-0.5">
                {report.metrics.strongVerbBulletCount}/{report.metrics.bulletCount}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-500">
                Quantified Impact
              </div>
              <div className="text-sm font-mono font-bold text-slate-950 tabular-nums mt-0.5">
                {report.metrics.quantifiedBulletCount} bullets
              </div>
            </div>
          </div>

          {/* Layout & Parseability Diagnostic Row */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-slate-600">
              <span className="font-semibold text-slate-900">
                Template Parsing:
              </span>{' '}
              {report.metrics.templateCompatibilityLabel}
            </div>
            {onNavigateToDesign && (
              <button
                type="button"
                onClick={onNavigateToDesign}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Change Template</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* 2. PRIORITY IMPROVEMENTS OR COMPLETE CONFIRMATION */}
        {priorityFixes.length > 0 ? (
          <section
            data-testid="ats-missing-fields"
            aria-labelledby="ats-priority-heading"
            className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3
                  id="ats-priority-heading"
                  className="text-[15px] font-bold text-slate-950 tracking-tight"
                >
                  Priority Improvements
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Address these high-impact fields to raise your readiness score.
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-amber-700 tabular-nums whitespace-nowrap">
                {priorityFixes.length} remaining
              </span>
            </div>

            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {priorityFixes.map((item) => {
                const recoverable = item.maxPoints - item.earnedPoints;
                return (
                  <div
                    key={item.id}
                    data-testid={`ats-missing-pill-${item.id}`}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {renderStatusIcon(item)}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-slate-950">
                            {item.shortName}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 text-xs">
                            ·
                          </span>
                          <span className="text-[11px] font-mono font-semibold text-amber-700 tabular-nums">
                            +{recoverable} pts available
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                          {item.suggestion}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid={`ats-fix-btn-${item.id}`}
                      onClick={() => handleNavigate(item.targetSectionId)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-950 hover:text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                    >
                      <span>Fix in Content</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <section
            data-testid="ats-all-complete-banner"
            className="bg-white rounded-xl border border-slate-200/90 px-5 py-4 flex items-center gap-3"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-950">
                All Core ATS Checks Passed
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Every critical section—contact, summary, experience depth, action verbs, skills, education, and certifications—is complete.
              </p>
            </div>
          </section>
        )}

        {/* 3. DETAILED SECTION & CONTENT AUDIT */}
        <section
          aria-labelledby="ats-audit-heading"
          className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3
                id="ats-audit-heading"
                className="text-[15px] font-bold text-slate-950 tracking-tight"
              >
                Section &amp; Content Audit
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Point-by-point breakdown of your 100-point ATS score.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter ATS checks"
              className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg self-start sm:self-auto shrink-0"
            >
              {(
                [
                  { id: 'all', label: `All (${report.totalCount})` },
                  {
                    id: 'attention',
                    label: `Needs Work (${report.missingCriticalFields.length})`,
                  },
                  {
                    id: 'passed',
                    label: `Passed (${report.passedCount})`,
                  },
                ] as const
              ).map((tab) => {
                const active = auditFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setAuditFilter(tab.id)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-950 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            data-testid="ats-checklist-grid"
            className="divide-y divide-slate-100 border-t border-slate-100"
          >
            {filteredCriteria.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No checks match this filter.
              </p>
            ) : (
              filteredCriteria.map((item) => (
                <div
                  key={item.id}
                  data-testid={`ats-criterion-${item.id}`}
                  data-passed={item.passed}
                  className="py-3 flex items-start gap-3"
                >
                  {renderStatusIcon(item)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="text-xs font-semibold text-slate-950">
                          {item.label}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 text-xs">
                          ·
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {CATEGORY_LABELS[item.category]}
                        </span>
                      </div>

                      <span className="text-xs font-mono font-semibold tabular-nums text-slate-600 shrink-0">
                        {item.earnedPoints}/{item.maxPoints}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                      {item.suggestion}
                    </p>

                    {!item.passed && (
                      <button
                        type="button"
                        onClick={() => handleNavigate(item.targetSectionId)}
                        className="mt-1.5 inline-flex items-center gap-0.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                      >
                        <span>Jump to {item.shortName}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 4. TARGET JOB DESCRIPTION KEYWORD CHECK */}
        <section
          aria-labelledby="ats-jd-heading"
          data-testid="ats-jd-matcher-section"
          className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <FileSearch className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
              <div>
                <h3
                  id="ats-jd-heading"
                  className="text-[15px] font-bold text-slate-950 tracking-tight"
                >
                  Job Description Keyword Check
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paste a target job posting below to compare required tools and skills against your resume.
                </p>
              </div>
            </div>

            {jobDescription.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setJobDescription('')}
                className="text-xs font-semibold text-slate-500 hover:text-slate-950 cursor-pointer whitespace-nowrap shrink-0"
              >
                Clear
              </button>
            )}
          </div>

          <textarea
            id="ats-jd-input"
            data-testid="ats-jd-textarea"
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste job requirements here (e.g., Seeking a Senior Product Manager with SQL, GA4, Experimentation, Roadmapping, and HubSpot experience)..."
            className="w-full px-3 py-2.5 text-xs bg-slate-50/75 hover:bg-slate-50 focus:bg-white border border-slate-200/90 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-colors leading-relaxed"
          />

          {keywordMatch.hasInput && (
            <div
              data-testid="ats-jd-results"
              className="pt-3 border-t border-slate-100 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-950">
                  Keyword Coverage
                </span>
                <span className="font-mono font-bold text-slate-950 tabular-nums">
                  {keywordMatch.matchPercentage}% · {keywordMatch.matchedKeywords.length} of{' '}
                  {keywordMatch.totalKeywords} terms matched
                </span>
              </div>

              {keywordMatch.missingKeywords.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-600">
                    Missing Keywords (click to add to Skills):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {keywordMatch.missingKeywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        data-testid={`ats-add-keyword-${kw}`}
                        onClick={() => handleAddKeywordSkill(kw)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-800 bg-slate-50 hover:bg-slate-950 hover:text-white border border-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{kw}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {keywordMatch.matchedKeywords.length > 0 && (
                <div className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-emerald-700">
                    Matched:
                  </span>{' '}
                  {keywordMatch.matchedKeywords.join(' · ')}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
