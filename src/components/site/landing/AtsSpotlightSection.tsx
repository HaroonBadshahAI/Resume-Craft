import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Link } from '../../../lib/router';
import { HOW_IT_WORKS_STEPS, buildAtsSpotlightSamples } from './landing-data';

export const AtsSpotlightSection: React.FC = () => {
  const samples = useMemo(() => buildAtsSpotlightSamples(), []);
  const [selectedSampleId, setSelectedSampleId] = useState<'polished' | 'draft'>(
    'draft'
  );

  const activeSample =
    samples.find((s) => s.id === selectedSampleId) || samples[0];
  const { report } = activeSample;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference -
    (Math.min(100, Math.max(0, report.totalScore)) / 100) * circumference;

  const ringStrokeClass =
    report.totalScore >= 80
      ? 'stroke-[#12B886] dark:stroke-[#38D9A9]'
      : 'stroke-[#F59F00] dark:stroke-[#FFC53D]';

  return (
    <section
      aria-labelledby="ats-spotlight-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Workflow Index */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
              How It Works &amp; Diagnostics
            </p>
            <h2
              id="ats-spotlight-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]"
            >
              Diagnostic ATS readiness, calculated locally.
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              No opaque AI scores or locked reports. Audit every section against a
              100-point rubric and job-description keyword matcher right beside your live sheet.
            </p>
          </div>

          <ol className="divide-y divide-[#E5E7EB] dark:divide-[#243049] border-y border-[#E5E7EB] dark:border-[#243049]">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <li key={step.number} className="flex items-start gap-4 py-4">
                <span className="font-mono text-xs font-bold text-[#3B5BDB] dark:text-[#748FFC] pt-0.5 shrink-0 tabular-nums">
                  {step.number}
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div>
            <Link
              to="/guides/how-to-pass-ats-screening"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline"
            >
              <span>Read the full ATS screening guide</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right: Architectural Diagnostic Workbench */}
        <div
          data-testid="ats-spotlight-card"
          className="lg:col-span-7 rounded-xl border border-[#E5E7EB] dark:border-[#243049] bg-[#FFFFFF] dark:bg-[#121A2E] overflow-hidden shadow-[0_18px_45px_-22px_rgba(15,23,42,0.16)]"
        >
          {/* Console Header Bar */}
          <div className="px-5 sm:px-7 py-4 border-b border-[#E5E7EB] dark:border-[#243049] bg-[#FAFAF7] dark:bg-[#0E1526] flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#475569] dark:text-[#CBD5E1]">
                Rubric Simulation
              </p>
              <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {activeSample.subtitle}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Compare ATS audit profile"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F3F4F0] dark:bg-[#18223A] border border-[#E5E7EB] dark:border-[#243049]"
            >
              {samples.map((sample) => {
                const active = sample.id === activeSample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`ats-sample-${sample.id}`}
                    onClick={() => setSelectedSampleId(sample.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0F172A] text-white dark:bg-[#F1F5F9] dark:text-[#0B1020]'
                        : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {sample.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 sm:p-7 space-y-6">
            {/* Score Ring + 4 Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 flex items-center gap-4">
                <div className="relative w-20 h-20 shrink-0">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                    <circle
                      cx="40"
                      cy="40"
                      r={radius}
                      fill="none"
                      strokeWidth="7"
                      className="stroke-[#E5E7EB] dark:stroke-[#243049]"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r={radius}
                      fill="none"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className={`${ringStrokeClass} transition-all duration-300`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      data-testid="ats-spotlight-score"
                      className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9] leading-none tabular-nums"
                    >
                      {report.totalScore}
                    </span>
                    <span className="font-mono text-[10px] text-[#475569] dark:text-[#CBD5E1]">
                      /100
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p
                    className={`font-mono text-xs font-bold uppercase tracking-wider ${
                      report.totalScore >= 80
                        ? 'text-[#0F766E] dark:text-[#38D9A9]'
                        : 'text-[#B45309] dark:text-[#FFC53D]'
                    }`}
                  >
                    {report.ratingLabel}
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                    {report.passedCount} of {report.totalCount} core checks passed
                  </p>
                </div>
              </div>

              <div className="sm:col-span-7 grid grid-cols-2 gap-x-4 gap-y-3">
                {report.pillarScores.map((pillar) => (
                  <div key={pillar.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {pillar.label}
                      </span>
                      <span className="font-mono text-[11px] text-[#475569] dark:text-[#CBD5E1] tabular-nums shrink-0">
                        {pillar.earned}/{pillar.max}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-[#243049] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pillar.percentage >= 85
                            ? 'bg-[#12B886] dark:bg-[#38D9A9]'
                            : 'bg-[#3B5BDB] dark:bg-[#748FFC]'
                        }`}
                        style={{ width: `${pillar.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hairline-Divided Diagnostic Feed */}
            <div className="border-t border-[#E5E7EB] dark:border-[#243049] divide-y divide-[#E5E7EB] dark:divide-[#243049]">
              {report.criticalIssues.length === 0 && report.suggestionIssues.length === 0 ? (
                <div className="py-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#12B886] dark:text-[#38D9A9] shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      All core ATS signals satisfied
                    </p>
                    <p className="text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                      Contact details, 40+ word summary, quantified bullets, action verbs, and
                      credentials are complete.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {report.criticalIssues.slice(0, 2).map((issue) => (
                    <div
                      key={issue.id}
                      className="py-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <AlertCircle className="w-4 h-4 text-[#E03131] dark:text-[#FF6B6B] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                            <span className="text-[#E03131] dark:text-[#FF6B6B]">
                              Critical
                            </span>{' '}
                            · {issue.title}
                          </p>
                          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                            {issue.summary}
                          </p>
                        </div>
                      </div>
                      {issue.pointsAvailable > 0 && (
                        <span className="font-mono text-[11px] font-semibold text-[#E03131] dark:text-[#FF6B6B] shrink-0 tabular-nums">
                          +{issue.pointsAvailable} pts
                        </span>
                      )}
                    </div>
                  ))}

                  {report.suggestionIssues.slice(0, 2).map((issue) => (
                    <div
                      key={issue.id}
                      className="py-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Sparkles className="w-4 h-4 text-[#F59F00] dark:text-[#FFC53D] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                            <span className="text-[#B45309] dark:text-[#FFC53D]">
                              Suggestion
                            </span>{' '}
                            · {issue.title}
                          </p>
                          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                            {issue.summary}
                          </p>
                        </div>
                      </div>
                      {issue.pointsAvailable > 0 && (
                        <span className="font-mono text-[11px] font-semibold text-[#B45309] dark:text-[#FFC53D] shrink-0 tabular-nums">
                          +{issue.pointsAvailable} pts
                        </span>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#243049] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#475569] dark:text-[#CBD5E1]">
                Includes job-description keyword matcher inside the Builder.
              </span>
              <Link
                to="/builder"
                className="inline-flex items-center gap-1.5 font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline whitespace-nowrap"
              >
                <span>Run check on your resume</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
