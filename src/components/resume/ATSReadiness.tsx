import React, { useMemo, useState } from 'react';
import { useResumeStore } from '../../lib/resume/store';
import {
  ATSCategory,
  ATSIssue,
  analyzeJobDescriptionMatch,
  calculateATSScore,
} from '../../lib/resume/ats-score';
import { getSuggestedSkills } from '../../lib/resume/writing-assistant';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileSearch,
  Lightbulb,
  PanelLeftClose,
  Plus,
  ShieldCheck,
  Wand2,
  XCircle,
} from 'lucide-react';

type IssueFilter = 'all' | 'critical' | 'suggestions';

const CATEGORY_LABELS: Record<ATSCategory | 'formatting', string> = {
  identity: 'Identity',
  experience: 'Experience',
  qualifications: 'Skills',
  credentials: 'Credentials',
  formatting: 'Formatting',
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
  const addSkillsBatch = useResumeStore((s) => s.addSkillsBatch);
  const writeSummaryForMe = useResumeStore((s) => s.writeSummaryForMe);
  const improveAllExperienceBullets = useResumeStore(
    (s) => s.improveAllExperienceBullets
  );
  const setTemplate = useResumeStore((s) => s.setTemplate);
  const addToast = useResumeStore((s) => s.addToast);

  const [issueFilter, setIssueFilter] = useState<IssueFilter>('all');
  const [criticalOverride, setCriticalOverride] = useState<boolean | null>(null);
  const [suggestionsOverride, setSuggestionsOverride] = useState<boolean | null>(null);
  const [passedExpanded, setPassedExpanded] = useState(false);
  const [jdExpanded, setJdExpanded] = useState(true);
  const [expandedIssueIds, setExpandedIssueIds] = useState<Record<string, boolean>>(
    {}
  );
  const [jobDescription, setJobDescription] = useState('');

  const report = useMemo(() => calculateATSScore(resume), [resume]);
  const criticalExpanded =
    criticalOverride !== null ? criticalOverride : report.criticalIssues.length > 0;
  const suggestionsExpanded =
    suggestionsOverride !== null
      ? suggestionsOverride
      : report.suggestionIssues.length > 0;
  const keywordMatch = useMemo(
    () => analyzeJobDescriptionMatch(resume, jobDescription),
    [resume, jobDescription]
  );

  // Resume Strength circular progress ring geometry
  const ringSize = 92;
  const radius = 37;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (report.totalScore / 100) * circumference;

  const strokeColor =
    report.totalScore >= 85
      ? '#12B886'
      : report.totalScore >= 60
        ? '#3B5BDB'
        : '#F59F00';

  const statusTextClass =
    report.totalScore >= 85
      ? 'text-[#12B886] dark:text-[#38D9A9]'
      : report.totalScore >= 60
        ? 'text-[#3B5BDB] dark:text-[#748FFC]'
        : 'text-[#F59F00] dark:text-[#FFC53D]';

  const criticalRecoverablePts = report.criticalIssues.reduce(
    (sum, item) => sum + item.pointsAvailable,
    0
  );
  const suggestionRecoverablePts = report.suggestionIssues.reduce(
    (sum, item) => sum + item.pointsAvailable,
    0
  );

  const toggleIssueDetail = (id: string) => {
    setExpandedIssueIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleFixNavigate = (issue: ATSIssue) => {
    if (issue.targetSectionId === 'design') {
      onNavigateToDesign?.();
      return;
    }
    if (onNavigateToSection) {
      onNavigateToSection(issue.targetSectionId);
      return;
    }
    const el = document.getElementById(issue.targetSectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAutoFix = (issue: ATSIssue) => {
    switch (issue.autoFixKind) {
      case 'write-summary':
        writeSummaryForMe();
        break;
      case 'suggest-skills': {
        const { suggestions } = getSuggestedSkills(
          resume.personal.jobTitle,
          resume.skills
        );
        const needed = Math.max(1, 5 - resume.skills.length);
        const toAdd = suggestions.slice(0, Math.max(needed, 5));
        const addedCount = addSkillsBatch(toAdd);
        if (addedCount > 0) {
          addToast({
            type: 'success',
            title: `Added ${addedCount} Recommended Skills`,
            description:
              'Relevant core skills for your role were added to boost ATS keyword matching.',
          });
        }
        break;
      }
      case 'improve-verbs':
        improveAllExperienceBullets();
        break;
      case 'switch-single-column':
        setTemplate('classic');
        addToast({
          type: 'success',
          title: 'Switched to Classic ATS Layout',
          description:
            'Single-column reading order ensures clean parsing on strict ATS portals.',
        });
        break;
      default:
        handleFixNavigate(issue);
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

  const renderIssueRow = (issue: ATSIssue) => {
    const isExpanded = Boolean(expandedIssueIds[issue.id]);
    const isCritical = issue.impact === 'critical';

    return (
      <div
        key={issue.id}
        data-testid={`ats-issue-${issue.id}`}
        data-impact={issue.impact}
        className="py-3"
      >
        <div className="flex items-start justify-between gap-3">
          {/* Expandable summary trigger (accessible button, no nested buttons inside) */}
          <button
            type="button"
            aria-expanded={isExpanded}
            data-testid={`ats-issue-toggle-${issue.id}`}
            onClick={() => toggleIssueDetail(issue.id)}
            className="flex-1 min-w-0 flex items-start gap-2.5 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B5BDB] dark:focus-visible:ring-[#748FFC] rounded-md -m-1 p-1"
          >
            {isCritical ? (
              <XCircle className="w-4 h-4 text-[#E03131] dark:text-[#FF6B6B] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#F59F00] dark:text-[#FFC53D] shrink-0 mt-0.5" />
            )}

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#3B5BDB] dark:group-hover:text-[#748FFC] transition-colors">
                  {issue.title}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                  ·
                </span>
                <span className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                  {CATEGORY_LABELS[issue.category]}
                </span>
                {issue.pointsAvailable > 0 && (
                  <>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-mono font-semibold tabular-nums ${
                        isCritical
                          ? 'text-[#E03131] dark:text-[#FF6B6B]'
                          : 'text-[#F59F00] dark:text-[#FFC53D]'
                      }`}
                    >
                      +{issue.pointsAvailable} pts
                    </span>
                  </>
                )}
              </div>

              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 leading-snug">
                {issue.summary}
              </p>

              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1] group-hover:text-[#0F172A] dark:group-hover:text-[#F1F5F9] transition-colors">
                {isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
                <span>{isExpanded ? 'Hide guidance' : 'Inspect details'}</span>
              </span>
            </div>
          </button>

          {/* Direct Fix Button */}
          <button
            type="button"
            data-testid={`ats-fix-btn-${issue.id}`}
            onClick={() => handleFixNavigate(issue)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isCritical
                ? 'bg-[#3B5BDB] hover:bg-[#2F4AC0] text-white dark:bg-[#748FFC] dark:hover:bg-[#91A7FF] dark:text-[#0B1020]'
                : 'bg-[#F3F4F0] dark:bg-[#18223A] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#3B5BDB] hover:text-white dark:hover:bg-[#748FFC] dark:hover:text-[#0B1020]'
            }`}
          >
            <span>Fix</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Progressive Disclosure Detail Drawer */}
        {isExpanded && (
          <div
            data-testid={`ats-issue-detail-${issue.id}`}
            className="mt-2.5 ml-6 p-3.5 rounded-lg bg-[#FAFAF7] dark:bg-[#0B1020] space-y-2.5 text-xs"
          >
            <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{issue.whyItMatters}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#243049]">
              <div>
                <span className="text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                  Current Status
                </span>
                <div className="font-mono text-[11px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] mt-0.5 tabular-nums">
                  {issue.currentValue}
                </div>
              </div>
              <div>
                <span className="text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                  ATS Benchmark
                </span>
                <div className="font-mono text-[11px] font-semibold text-[#12B886] dark:text-[#38D9A9] mt-0.5 tabular-nums">
                  {issue.targetValue}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#243049] flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] leading-snug flex-1 min-w-[200px]">
                <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Action:</span>{' '}
                {issue.howToFix}
              </p>

              {issue.autoFixKind && issue.autoFixLabel && (
                <button
                  type="button"
                  data-testid={`ats-autofix-btn-${issue.id}`}
                  onClick={() => handleAutoFix(issue)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#748FFC] bg-white dark:bg-[#121A2E] border border-[#3B5BDB]/30 dark:border-[#748FFC]/30 hover:bg-[#3B5BDB] hover:text-white dark:hover:bg-[#748FFC] dark:hover:text-[#0B1020] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>{issue.autoFixLabel}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const totalOpenIssues =
    report.criticalIssues.length + report.suggestionIssues.length;

  const showCriticalGroup =
    issueFilter === 'all' || issueFilter === 'critical';
  const showSuggestionGroup =
    issueFilter === 'all' || issueFilter === 'suggestions';

  return (
    <div
      data-testid="ats-readiness-panel"
      className="relative min-h-0 flex-1 flex flex-col bg-[#FAFAF7] dark:bg-[#0B1020] overflow-hidden"
    >
      {/* Desktop Studio Sub-Header */}
      <div className="hidden lg:flex lg:sticky lg:top-0 z-10 h-11 px-4 lg:px-5 bg-white dark:bg-[#121A2E] border-b border-[#E5E7EB] dark:border-[#243049] items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight truncate">
            ATS Check
          </h2>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
            ·
          </span>
          <span className="text-xs text-[#475569] dark:text-[#CBD5E1] font-mono tabular-nums whitespace-nowrap">
            {report.criticalIssues.length} critical ·{' '}
            {report.suggestionIssues.length} suggestions
          </span>
        </div>

        {onCollapseSidebar && (
          <button
            type="button"
            data-testid="collapse-editor-btn"
            onClick={onCollapseSidebar}
            title="Collapse studio sidebar"
            aria-label="Collapse studio sidebar"
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F4F0] dark:hover:bg-[#18223A] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
            <span>Hide</span>
          </button>
        )}
      </div>

      {/* Scrollable ATS Diagnostics Workspace */}
      <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain studio-scroll p-4 sm:p-5 space-y-4">
        {/* 1. VISUAL RESUME STRENGTH PROGRESS RING & PILLAR TELEMETRY */}
        <section
          aria-labelledby="ats-overview-heading"
          data-testid="resume-strength-card"
          className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Visual Resume Strength Ring */}
            <div
              data-testid="resume-strength-ring"
              className="relative flex items-center justify-center shrink-0 self-start sm:self-center"
              style={{ width: ringSize, height: ringSize }}
            >
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 92 92"
                role="img"
                aria-label={`Resume Strength ${report.totalScore} out of 100`}
              >
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  className="stroke-slate-200 dark:stroke-slate-700"
                  strokeWidth="6.5"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 250ms ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className="text-2xl font-display font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums leading-none"
                  data-testid="ats-score-value"
                >
                  {report.totalScore}
                </span>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums mt-0.5">
                  /100
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="ats-overview-heading"
                  className="text-[15px] font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight"
                >
                  Resume Strength
                </h3>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                  ·
                </span>
                <span
                  data-testid="ats-rating-badge"
                  className={`text-xs font-semibold ${statusTextClass}`}
                >
                  {report.ratingLabel}
                </span>
              </div>

              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {report.criticalIssues.length === 0 &&
                report.suggestionIssues.length === 0
                  ? 'All core ATS benchmarks and optimization suggestions are satisfied.'
                  : `${report.criticalIssues.length} critical ${
                      report.criticalIssues.length === 1 ? 'issue' : 'issues'
                    } and ${report.suggestionIssues.length} ${
                      report.suggestionIssues.length === 1
                        ? 'suggestion'
                        : 'suggestions'
                    } identified across your resume.`}
              </p>

              {/* 4-Pillar Coverage Progress Bars */}
              <div className="pt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                {report.pillarScores.map((pillar) => (
                  <div key={pillar.category} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#475569] dark:text-[#CBD5E1] truncate">
                        {pillar.label}
                      </span>
                      <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums shrink-0 ml-1">
                        {pillar.earned}/{pillar.max}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#F3F4F0] dark:bg-[#18223A] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${pillar.percentage}%`,
                          backgroundColor:
                            pillar.percentage >= 85
                              ? '#12B886'
                              : pillar.percentage >= 50
                                ? '#3B5BDB'
                                : '#F59F00',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Factual Telemetry Strip */}
          <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#243049] grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <div className="text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                Total Words
              </div>
              <div className="text-xs font-mono font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums mt-0.5">
                {report.metrics.totalWords}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                Summary
              </div>
              <div className="text-xs font-mono font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums mt-0.5">
                {report.metrics.summaryWords} words
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                Action Verbs
              </div>
              <div className="text-xs font-mono font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums mt-0.5">
                {report.metrics.strongVerbBulletCount}/{report.metrics.bulletCount}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                Quantified
              </div>
              <div className="text-xs font-mono font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums mt-0.5">
                {report.metrics.quantifiedBulletCount} bullets
              </div>
            </div>
          </div>
        </section>

        {/* 2. IMPACT FILTER BAR */}
        <div className="flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Filter ATS findings by impact"
            className="inline-flex items-center gap-0.5 p-0.5 bg-[#F3F4F0] dark:bg-[#18223A] rounded-lg"
          >
            {(
              [
                { id: 'all', label: `All (${totalOpenIssues})` },
                {
                  id: 'critical',
                  label: `Critical (${report.criticalIssues.length})`,
                },
                {
                  id: 'suggestions',
                  label: `Suggestions (${report.suggestionIssues.length})`,
                },
              ] as const
            ).map((tab) => {
              const active = issueFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`ats-filter-${tab.id}`}
                  onClick={() => setIssueFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-white dark:bg-[#121A2E] text-[#0F172A] dark:text-[#F1F5F9] shadow-2xs'
                      : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. TIER 1 — CRITICAL ISSUES (PROGRESSIVE DISCLOSURE ACCORDION) */}
        {showCriticalGroup && (
          <section
            data-testid="ats-group-critical"
            aria-labelledby="ats-critical-heading"
            className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={criticalExpanded}
              data-testid="ats-toggle-critical"
              onClick={() => setCriticalOverride(!criticalExpanded)}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAF7] dark:hover:bg-[#18223A] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {report.criticalIssues.length > 0 ? (
                  <XCircle className="w-4 h-4 text-[#E03131] dark:text-[#FF6B6B] shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      id="ats-critical-heading"
                      className="text-[13px] font-bold text-[#0F172A] dark:text-[#F1F5F9]"
                    >
                      Critical Issues
                    </h3>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                      ·
                    </span>
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums ${
                        report.criticalIssues.length > 0
                          ? 'text-[#E03131] dark:text-[#FF6B6B]'
                          : 'text-[#12B886] dark:text-[#38D9A9]'
                      }`}
                    >
                      {report.criticalIssues.length === 0
                        ? '0 blockers'
                        : `${report.criticalIssues.length} ${
                            report.criticalIssues.length === 1
                              ? 'blocker'
                              : 'blockers'
                          } · +${criticalRecoverablePts} pts`}
                    </span>
                  </div>
                </div>
              </div>

              {criticalExpanded ? (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {criticalExpanded && (
              <div className="px-5 pb-2 border-t border-[#E5E7EB] dark:border-[#243049] divide-y divide-[#E5E7EB] dark:divide-[#243049]">
                {report.criticalIssues.length === 0 ? (
                  <p className="py-3.5 text-xs text-[#475569] dark:text-[#CBD5E1]">
                    No critical ATS blockers detected. Core contact, summary, experience depth, skills, and education pass screening thresholds.
                  </p>
                ) : (
                  report.criticalIssues.map(renderIssueRow)
                )}
              </div>
            )}
          </section>
        )}

        {/* 4. TIER 2 — SUGGESTIONS (PROGRESSIVE DISCLOSURE ACCORDION) */}
        {showSuggestionGroup && (
          <section
            data-testid="ats-group-suggestions"
            aria-labelledby="ats-suggestions-heading"
            className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={suggestionsExpanded}
              data-testid="ats-toggle-suggestions"
              onClick={() => setSuggestionsOverride(!suggestionsExpanded)}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAF7] dark:hover:bg-[#18223A] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {report.suggestionIssues.length > 0 ? (
                  <Lightbulb className="w-4 h-4 text-[#F59F00] dark:text-[#FFC53D] shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      id="ats-suggestions-heading"
                      className="text-[13px] font-bold text-[#0F172A] dark:text-[#F1F5F9]"
                    >
                      Suggestions
                    </h3>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                      ·
                    </span>
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums ${
                        report.suggestionIssues.length === 0
                          ? 'text-[#12B886] dark:text-[#38D9A9]'
                          : 'text-[#F59F00] dark:text-[#FFC53D]'
                      }`}
                    >
                      {report.suggestionIssues.length === 0
                        ? 'All optimizations met'
                        : `${report.suggestionIssues.length} ${
                            report.suggestionIssues.length === 1
                              ? 'optimization'
                              : 'optimizations'
                          }${
                            suggestionRecoverablePts > 0
                              ? ` · +${suggestionRecoverablePts} pts`
                              : ''
                          }`}
                    </span>
                  </div>
                </div>
              </div>

              {suggestionsExpanded ? (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {suggestionsExpanded && (
              <div className="px-5 pb-2 border-t border-[#E5E7EB] dark:border-[#243049] divide-y divide-[#E5E7EB] dark:divide-[#243049]">
                {report.suggestionIssues.length === 0 ? (
                  <p className="py-3.5 text-xs text-[#475569] dark:text-[#CBD5E1]">
                    Every optimization suggestion—including action verbs, measurable impact, profile links, and reading order—is already satisfied.
                  </p>
                ) : (
                  report.suggestionIssues.map(renderIssueRow)
                )}
              </div>
            )}
          </section>
        )}

        {/* 5. TIER 3 — PASSED CHECKS (COLLAPSED BY DEFAULT) */}
        <section
          data-testid="ats-group-passed"
          aria-labelledby="ats-passed-heading"
          className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] overflow-hidden"
        >
          <button
            type="button"
            aria-expanded={passedExpanded}
            data-testid="ats-toggle-passed"
            onClick={() => setPassedExpanded((prev) => !prev)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAF7] dark:hover:bg-[#18223A] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h3
                  id="ats-passed-heading"
                  className="text-[13px] font-bold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Passed Checks
                </h3>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                  ·
                </span>
                <span className="text-xs font-mono font-semibold text-[#12B886] dark:text-[#38D9A9] tabular-nums">
                  {report.passedChecks.length} verified
                </span>
              </div>
            </div>

            {passedExpanded ? (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {passedExpanded && (
            <div
              data-testid="ats-passed-list"
              className="px-5 pb-2 border-t border-[#E5E7EB] dark:border-[#243049] divide-y divide-[#E5E7EB] dark:divide-[#243049]"
            >
              {report.passedChecks.length === 0 ? (
                <p className="py-3.5 text-xs text-[#475569] dark:text-[#CBD5E1]">
                  No checks passed yet. Resolve Critical Issues above to build your Resume Strength.
                </p>
              ) : (
                report.passedChecks.map((item) => (
                  <div
                    key={item.id}
                    data-testid={`ats-passed-item-${item.id}`}
                    className="py-2.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-[#12B886] dark:text-[#38D9A9] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                            {item.title}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                            ·
                          </span>
                          <span className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                            {CATEGORY_LABELS[item.category]}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 leading-snug">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    {item.maxPoints > 0 && (
                      <span className="text-xs font-mono font-semibold text-[#12B886] dark:text-[#38D9A9] tabular-nums shrink-0">
                        {item.earnedPoints}/{item.maxPoints}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        {/* 6. JOB DESCRIPTION KEYWORD CHECK (PROGRESSIVE DISCLOSURE) */}
        <section
          aria-labelledby="ats-jd-heading"
          data-testid="ats-jd-matcher-section"
          className="bg-white dark:bg-[#121A2E] rounded-xl border border-[#E5E7EB] dark:border-[#243049] overflow-hidden"
        >
          <button
            type="button"
            aria-expanded={jdExpanded}
            data-testid="ats-toggle-jd"
            onClick={() => setJdExpanded((prev) => !prev)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAFAF7] dark:hover:bg-[#18223A] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <FileSearch className="w-4 h-4 text-[#475569] dark:text-[#CBD5E1] shrink-0" />
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h3
                  id="ats-jd-heading"
                  className="text-[13px] font-bold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Job Description Keyword Check
                </h3>
                {keywordMatch.hasInput && (
                  <>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                      ·
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#3B5BDB] dark:text-[#748FFC] tabular-nums">
                      {keywordMatch.matchPercentage}% match
                    </span>
                  </>
                )}
              </div>
            </div>

            {jdExpanded ? (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {jdExpanded && (
            <div className="px-5 pb-4 pt-3 border-t border-[#E5E7EB] dark:border-[#243049] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                  Paste a target job posting to compare required skills and tools against your resume.
                </p>
                {jobDescription.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setJobDescription('')}
                    className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Clear
                  </button>
                )}
              </div>

              <textarea
                id="ats-jd-input"
                data-testid="ats-jd-textarea"
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste job requirements here (e.g., Seeking a Senior Product Manager with SQL, GA4, Experimentation, Roadmapping, and HubSpot experience)..."
                className="w-full px-3 py-2.5 text-xs bg-[#FAFAF7] dark:bg-[#0B1020] hover:bg-slate-50 dark:hover:bg-[#121A2E] focus:bg-white dark:focus:bg-[#121A2E] border border-[#E5E7EB] dark:border-[#243049] rounded-lg text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:focus:ring-[#748FFC]/30 focus:border-[#3B5BDB] dark:focus:border-[#748FFC] transition-colors leading-relaxed"
              />

              {keywordMatch.hasInput && (
                <div
                  data-testid="ats-jd-results"
                  className="pt-3 border-t border-[#E5E7EB] dark:border-[#243049] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Keyword Coverage
                    </span>
                    <span className="font-mono font-bold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                      {keywordMatch.matchPercentage}% · {keywordMatch.matchedKeywords.length} of{' '}
                      {keywordMatch.totalKeywords} terms matched
                    </span>
                  </div>

                  {keywordMatch.missingKeywords.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1]">
                        Missing Keywords (click to add to Skills):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {keywordMatch.missingKeywords.map((kw) => (
                          <button
                            key={kw}
                            type="button"
                            data-testid={`ats-add-keyword-${kw}`}
                            onClick={() => handleAddKeywordSkill(kw)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] bg-[#FAFAF7] dark:bg-[#18223A] hover:bg-[#3B5BDB] hover:text-white dark:hover:bg-[#748FFC] dark:hover:text-[#0B1020] border border-[#E5E7EB] dark:border-[#243049] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{kw}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {keywordMatch.matchedKeywords.length > 0 && (
                    <div className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                      <span className="font-semibold text-[#12B886] dark:text-[#38D9A9]">
                        Matched:
                      </span>{' '}
                      {keywordMatch.matchedKeywords.join(' · ')}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
