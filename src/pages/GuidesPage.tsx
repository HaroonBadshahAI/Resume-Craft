import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from '../lib/router';
import { SiteLayout } from '../components/site/SiteLayout';

export interface GuideArticle {
  slug: string;
  category: string;
  title: string;
  summary: string;
  readingTime: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export const RESUME_GUIDES: GuideArticle[] = [
  {
    slug: 'how-to-pass-ats-screening',
    category: 'ATS Optimization',
    title: 'How to Pass ATS Screening Without Losing Visual Polish',
    summary:
      'Practical rules for structuring headings, searchable PDF text, dates, and role keywords so applicant tracking systems parse your resume accurately.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Use standard section headings and predictable hierarchy',
        paragraphs: [
          'Applicant tracking systems rely on clear labels to separate work history, education, and skills. Creative labels like "Where I Made Magic" frequently cause parsers to drop roles or misclassify dates.',
        ],
        bullets: [
          'Stick to clear headings: Professional Summary, Work Experience, Education, Skills, Projects, and Certifications.',
          'Use consistent Month Year dates (for example, Jan 2022 – Present) so automated timelines calculate tenure cleanly.',
          'Export searchable vector PDFs rather than flattened images.',
        ],
      },
      {
        heading: 'Write measurable achievement bullets',
        paragraphs: [
          'Recruiters and ATS ranking models look for specific domain verbs paired with verifiable outcomes rather than generic duty lists.',
        ],
        bullets: [
          'Lead each bullet with a strong action verb (Architected, Reduced, Shipped, Directed).',
          'Quantify scope with metrics such as revenue impact, latency reductions, team size, or conversion lift.',
          'Mirror exact technical terms from the target job description naturally inside your bullets and skills list.',
        ],
      },
    ],
  },
  {
    slug: 'writing-impactful-experience-bullets',
    category: 'Resume Writing',
    title: 'Writing High-Impact Work Experience Bullets',
    summary:
      'Turn daily job responsibilities into concise, outcome-driven achievement statements that stand out in a six-second recruiter scan.',
    readingTime: '3 min read',
    sections: [
      {
        heading: 'Follow the Action + Scope + Outcome structure',
        paragraphs: [
          'Every bullet should answer what you built or led, the environment or scale involved, and why it mattered to the business or customers.',
        ],
        bullets: [
          'Keep bullets to 1–2 crisp lines so the eye never hits a dense wall of text.',
          'Prioritize your 3–5 strongest outcomes for recent roles and trim older internships or early jobs.',
          'Use the ATS Check tab in the Builder to spot short summaries or missing metrics automatically.',
        ],
      },
    ],
  },
  {
    slug: 'choosing-the-right-resume-template',
    category: 'Layout & Design',
    title: 'Choosing the Right Resume Layout for Your Industry',
    summary:
      'Match single-column classic layouts, modern two-column splits, or technical LaTeX-inspired sheets to the expectations of your target industry.',
    readingTime: '3 min read',
    sections: [
      {
        heading: 'Match structure to recruiter expectations',
        paragraphs: [
          'Finance, law, management consulting, and enterprise engineering teams often favor single-column layouts such as Harvard Ivy, Classic Corporate, or Minimal ATS. Product design, marketing, and creative roles benefit from structured two-column grids like Modern Professional, Nordic Split, or Swiss Editorial Grid.',
        ],
        bullets: [
          'Harvard Ivy and Minimal ATS turn off profile photos by default for conservative screening standards.',
          'Tech Minimal highlights technical stacks prominently above engineering experience.',
          'You can preview all 10 layouts on your existing resume data in one click inside the Builder.',
        ],
      },
    ],
  },
];

export default function GuidesPage() {
  return (
    <SiteLayout
      title="Resume & ATS Guides"
      description="Actionable guides on ATS resume formatting, achievement bullets, and choosing the right resume layout."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#748FFC]">
            Career Playbook
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            Resume &amp; ATS Guides
          </h1>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            Practical, no-fluff guides on formatting, ATS parsing, and bullet
            writing you can apply directly in the Builder.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESUME_GUIDES.map((guide) => (
            <article
              key={guide.slug}
              className="rounded-2xl border border-[#E5E7EB] dark:border-[#243049] bg-white dark:bg-[#121A2E] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#3B5BDB] dark:text-[#748FFC]">
                    {guide.category}
                  </span>
                  <span className="text-[#475569] dark:text-[#CBD5E1]">
                    {guide.readingTime}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  <Link
                    to={`/guides/${guide.slug}`}
                    className="hover:text-[#3B5BDB] dark:hover:text-[#748FFC] transition-colors"
                  >
                    {guide.title}
                  </Link>
                </h2>
                <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                  {guide.summary}
                </p>
              </div>

              <Link
                to={`/guides/${guide.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline pt-2 border-t border-[#E5E7EB] dark:border-[#243049]"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Read guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
