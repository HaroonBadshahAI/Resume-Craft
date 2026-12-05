# Changelog

## Phase 1 — Codebase Audit & Critical Builder Fixes (2026-12-04)

### Audit
- Created `AUDIT.md` documenting current stack, directory architecture, Builder vs. target site gaps, bundle size (`1,008.70 KB` initial chunk), unused legacy packages (`@google/genai`, `express`), and static prerendering plan for Vite 8.

### Builder Fixes
- **PDF Export (`src/lib/resume/pdf-export.ts`):**
  - Replaced bottom-left pixel sampling with exact `[data-pdf-sidebar="true"]` bounding-box and computed background detection so both left sidebars (`Modern`) and right sidebars (`Nordic`) render continuously across multi-page PDFs.
  - Added pure, unit-testable `computePageSlicesFromBounds` with top/bottom continuation margins (`24px` top offset on page 2+) and midpoint-based invisible text/link ownership so lines are never cut or duplicated at page breaks.
  - Exported `normalizePdfTextEncoding` with Latin-Extended transliteration and `EUR`/`INR` currency mapping for searchable ATS text layers.
- **Clickable PDF Hyperlinks & Fine-Grained Page Breaks (`src/components/resume/templates/shared/TemplatePrimitives.tsx`):**
  - Rendered contact emails, phone numbers, LinkedIn, website, and custom links as safe `<a href>` elements with `pointer-events-none` on preview sheets so preview stays inert while exported PDFs contain clickable links.
  - Added `data-pdf-block` onto individual bullet `<li>` items inside `ResumeBulletList` so long experience entries never slice mid-line.
- **Multi-Page Live Preview Guides (`src/components/resume/ResumeDocument.tsx`, `ResumePreview.tsx`, `FullPreviewOverlay.tsx`):**
  - Added dynamic `pageCount` boundary guide rendering for pages `1..(N-1)` in live and full-screen previews.
- **Template Switch State Preservation (`src/lib/resume/store.ts`):**
  - Preserved `photoSettings.visible` when switching templates so browsing past `Minimal ATS` never disables an uploaded photo.
- **10-Template Layout Parity & Overflow Fixes:**
  - Added `whitespace-pre-line` to summaries in `HarvardTemplate`, `TechTemplate`, `SwissTemplate`, `NordicTemplate`, and `MetroTemplate`.
  - Removed fabricated fallback job titles when `personal.jobTitle` is empty in `CreativeTemplate`, `TechTemplate`, `SwissTemplate`, `NordicTemplate`, and `MetroTemplate`.
  - Added `data-pdf-block` to `NordicTemplate` sidebar sections and `min-w-0` / `break-all` wrapping to project rows across templates.
- **Note:** `.git` is not initialized in the workspace directory, so phase progress is tracked in `AUDIT.md` and `CHANGELOG.md`.

## Phase 2 — Design System, Multi-Page Shell, Dark Mode & Route Scaffolds (2026-12-04)

### Brand Config & Design System ("Ink & Indigo")
- Created `src/config/brand.ts` centralizing `BRAND` (`ResumeCraft`, tagline, free promise, local storage notice, domain, support email, nav/footer links) and `INK_AND_INDIGO_TOKENS` + `CANONICAL_RESUME_SWATCHES`.
- Updated `src/index.css` with Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *));`, CSS theme variables (`--rc-*`), unlocked global page scrolling on `html, body, #root`, and dark `.studio-dot-grid` / `.studio-scroll` tokens.
- Added pre-paint inline theme detection script in `index.html` synchronized with `ThemeProvider` (`src/lib/theme.tsx`) supporting `system` (default), `light`, and `dark` persisted under `resumecraft_theme`.

### Routing & Global Site Shell
- Created zero-dependency History API router (`src/lib/routes.ts`, `src/lib/router.tsx`) covering `/`, `/builder`, `/templates`, `/templates/:slug`, `/examples`, `/examples/:slug`, `/guides`, `/guides/:slug`, `/preview`, `/about`, `/contact`, `/privacy`, `/terms`, and 404 fallback.
- Created `SiteNavbar`, `SiteFooter`, `SiteLayout`, and `ThemeToggle` (`src/components/site/`).
- Refactored `src/App.tsx` into a lazy-loaded `React.lazy` + `Suspense` route switcher wrapped in `MotionConfig reducedMotion="user"`.

### Builder Relocation & Full Dark Mode Support
- Moved the resume builder studio to `src/pages/BuilderPage.tsx` preserving `h-dvh max-h-dvh overflow-hidden`, supporting `?template=` and `?example=` query parameters, linking the wordmark back to `/`, and keeping the A4 `[data-testid="resume-document"]` sheet pure `#FFFFFF` in both light and dark UI modes.
- Added Ink & Indigo dark mode tokens across all Builder panels, editor forms, modals, ATS readiness view, and import review screens (`src/components/resume/`).

### Route Page Scaffolds & Tests
- Built complete baseline route pages under `src/pages/`: `HomePage`, `TemplatesPage`, `TemplateDetailPage`, `ExamplesPage`, `ExampleDetailPage`, `GuidesPage`, `GuideDetailPage`, `PreviewPage`, `AboutPage`, `ContactPage`, `PrivacyPage`, `TermsPage`, and `NotFoundPage`.
- Added `src/lib/routes.test.ts` covering pathname normalization, route matching, theme preference resolution/cycling, and `BRAND` link integrity (**42/42** tests passing).

## Phase 3 — Conversion-Focused Landing Page `/` (2026-12-04)

### Hero & Interactive Live Preview
- Built `HeroLivePreview` (`src/components/site/landing/HeroLivePreview.tsx`) rendering an actual scaled A4 `ResumeDocument` inside the hero with live role/template tabs, accent color swatches, pure `#FFFFFF` paper in dark mode, and one-click `/builder?template=...&example=...` handoff.
- Kept the core product guarantee (`"No signup. No payment. No watermark. 100% free."`) front and center alongside primary/secondary CTAs.

### Modular Landing Sections (`src/components/site/landing/`)
- **`BentoFeaturesSection`:** Asymmetric 6-column Bento Grid showcasing live A4 editing + clickable section-order preview (`Experience`, `Education`, `Projects`), browser-only privacy architecture, clickable vector PDF output, and client-side PDF/Word/OCR import.
- **`TemplateShowcaseSection`:** Interactive showcase displaying all 10 `TEMPLATE_DEFINITIONS` with category tabs (`All`, `Professional`, `Modern`, `Creative`), live accent swatch preview, and direct Builder/Inspect actions.
- **`AtsSpotlightSection`:** `01–03` workflow paired with a deterministic interactive `calculateATSScore()` preview comparing a polished starter vs. early draft across 4 rubric pillars and Critical vs. Suggestion diagnostics.
- **`FaqSection` & Proof Strip:** Honest grounded facts (`TRUST_PROOF_STATS`), featured role starters (`READY_TO_USE_STARTER_RESUMES`), accessible `aria-expanded` FAQ accordion (`LANDING_FAQ_ITEMS`), and closing conversion CTA.
- Added `src/components/site/landing/landing-data.test.ts` validating presets, overrides, ATS diagnostic contrast, and FAQ route integrity (**4/4** tests passing).

## Three-Phase Verification & Complete Design Overhaul (2026-12-04)

### Audit & Technical Fixes
- **Dynamic Document Metadata (`src/components/site/SiteLayout.tsx`):** Synchronized `document.title`, `meta[name="description"]`, `og:title`, and `og:description` automatically on every client-side route navigation.
- **Responsive Shared A4 Preview Engine (`src/components/resume/ScaledResumeSheet.tsx`):** Replaced duplicated `ResizeObserver` scaling logic in `HeroLivePreview` and fixed-width `794px` `<ResumeDocument />` containers across `/templates/:slug`, `/examples/:slug`, and `/preview` with one responsive `ScaledResumeSheet` viewport supporting dynamic page guides and zero mobile horizontal overflow.
- **Deduplicated Template Controls (`src/components/site/TemplateBrowserBar.tsx`):** Consolidated duplicated category filter tabs and `CANONICAL_RESUME_SWATCHES` bars across the landing showcase and `/templates`.
- **Deep-Link Import Support (`src/pages/BuilderPage.tsx`):** Added `?import=1` URL parameter handling so marketing CTAs open the PDF/Word/OCR import dialog directly inside the Builder.
- **Hero Preset Parity & Dark-Mode Token Alignment:** Exposed all 5 `HERO_PREVIEW_PRESETS` (including Operations) inside `HeroLivePreview` and updated focus-ring and semantic severity contrast tokens in `ATSReadiness.tsx`, `DesignStudioPanel.tsx`, and `ResumeEditor.tsx`.

### Architectural Print & Editorial Studio Overhaul
- **Typography & Drafting Surfaces (`index.html`, `src/index.css`):** Upgraded site display typography to `Bricolage Grotesque` paired with `Plus Jakarta Sans` UI copy and `JetBrains Mono` numerical readouts, while keeping `Cormorant Garamond` intact inside formal resume PDF templates. Added `.atelier-drafting-grid` specimen trays so pure `#FFFFFF` A4 sheets contrast crisply in both light and dark modes.
- **Landing & Global Chrome (`SiteNavbar`, `SiteFooter`, `HomePage`, `HeroLivePreview`, `BentoFeaturesSection`, `TemplateShowcaseSection`, `AtsSpotlightSection`, `FaqSection`):** Replaced repetitive boxed card stacks with hairline-divided editorial geometry, real scaled `<ScaledResumeSheet />` live specimens across all 10 templates and featured role starters, distinct architectural Bento feature cells, and a dark drafting closing band.
- **Interior Pages (`TemplatesPage`, `TemplateDetailPage`, `ExamplesPage`, `ExampleDetailPage`, `PreviewPage`, `GuidesPage`, `GuideDetailPage`, `AboutPage`, `ContactPage`, `PrivacyPage`, `TermsPage`, `NotFoundPage`):** Replaced wireframe bars and generic bordered card stacks with real scaled live resume specimens, live accent testing on template detail pages, ATS score readouts on role examples, and crisp editorial broadsheet typography.

## Master Build v2 · Phase 1 — Full Audit & Critical Fixes (2026-12-05)

### Audit & Diagnostics
- Completed full license, dependency, PDF output, SEO crawl, and responsive UI audit (`360px`, `768px`, `1440px` Light & Dark) in `AUDIT.md` with baseline captures stored under `/docs/screens/`.
- Verified real exported PDF (`526 KB`, 1 page) embeds selectable WinAnsi text (`57` lines) + 4 clickable links via invisible text layer over a `html2canvas-pro` JPEG image stream; scheduled full vector PDF replacement for Phase 5.
- Confirmed `curl` SSR/crawler check on `/templates` serves empty SPA shell (`robots.txt` / `sitemap.xml` / prerendering scheduled for Phase 8).

### Critical Fixes Implemented
- **Dependency & Config Hygiene (`package.json`, `vite.config.ts`):** Removed unused `@google/genai`, `express`, `dotenv`, and `@types/express` packages; migrated `vite.config.ts` from `__dirname` to `import.meta.dirname`.
- **Automatic LocalStorage Autosave Hook (`src/lib/resume/autosave.ts`, `use-resume-autosave.ts`, `BuilderPage.tsx`, `store.ts`):** Implemented debounced (`1.2s`) + periodic (`5s`) + `beforeunload`/`pagehide` localStorage autosave with live `"Saved"` / `"Saving…"` status in the Builder header.
- **Builder Sidebar ATS Readiness Widget (`src/components/resume/SidebarAtsWidget.tsx`, `ResumeEditor.tsx`):** Added live ATS Readiness Score card (`/100`, 4-pillar summary, next fix shortcut, Full ATS Check link) directly inside the Content editing sidebar.
- **Education Date Validation & 360px Mobile Tab Fix (`store.ts`, `ResumeEditor.tsx`):** Updated `updateEducation()` to use `isEndBeforeStart()` for year-only end dates and tightened `360px` mobile section tab spacing to eliminate mid-word clipping.
- **Unit Tests (`src/lib/resume/resume.test.ts`):** Added tests for `updateEducation`, `createAutosaveController`, and `jsPDF` + `pdfjs-dist` text/link extraction roundtrip.

## Master Build v2 · Phase 2 — Design System & Reusable UI Components (2026-12-05)

### Free Open-Source License Ledger & Class Utility
- **License Inventory (`THIRD_PARTY_LICENSES.md`):** Recorded every runtime and dev dependency (`@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `pdfjs-dist`, `tesseract.js`, `mammoth`, `jspdf`, `jszip`, `lucide-react`, `motion`, `zustand`, `clsx`, `tailwind-merge`, etc.), installed versions, SPDX licenses, Open Font License (`OFL-1.1`) typography, and local Tesseract `eng.traineddata` (`Apache-2.0`).
- **Tailwind Merge Utility (`src/lib/utils.ts`):** Added `cn()` combining `clsx` and `tailwind-merge`.

### Reusable Accessible UI Primitives (`src/components/ui/`)
- Built and exported a cohesive Ink & Indigo component suite via `src/components/ui/index.ts`:
  - `SectionHeader` (`h1`/`h2`/`h3`, mono eyebrow, balanced description, `action`/`meta` slots, optional hairline divider).
  - `Button` + pure `buttonVariants` (`primary`, `secondary`, `outline`, `ghost`, `danger`; `sm`/`md`/`lg`/`icon`; `loading` spinner, icon slots).
  - `Input`, `Textarea`, `FieldLabel`, and `Select` (`aria-invalid`, `aria-describedby` error/hint messages, Lucide chevron).
  - `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), compact rectangular `Badge` (`neutral`, `accent`, `success`, `warning`, `danger`, `outline`), `EmptyState`, `Skeleton` (`SkeletonText`, `ResumeCardSkeleton`), and `ToastItem`/`ToastContainer`.
  - Accessible `@radix-ui/react-dialog`-backed `Modal` (focus trap, Escape/backdrop dismissal, responsive scroll, `sm`–`xl` sizing) and `@radix-ui/react-tabs`-backed `Tabs` (`segmented` and `underline` variants with keyboard arrow navigation).

### Theme Tokens & Component Adoption
- **Theme Tokens (`src/index.css`, `src/config/brand.ts`):** Added `--rc-ring`, `--rc-shadow-card`, `--rc-radius-*`, `.no-scrollbar`, and centralized privacy/free-policy copy (`privacyBadgeShort`, `uiPolicyNote`).
- **Site & Builder Adoption:** Removed the decorative colored dot next to the navbar wordmark (`SiteNavbar.tsx`), wired `ConfirmDialog.tsx` to Radix `Modal` + `Button`, refactored `ToastViewport.tsx` to `ToastContainer`/`ToastItem`, upgraded `TemplateBrowserBar.tsx` to keyboard-accessible Radix `Tabs`, and adopted `SectionHeader`, `buttonVariants`, and `EmptyState` across `HomePage.tsx`, `TemplatesPage.tsx`, `ExamplesPage.tsx`, `SiteFooter.tsx`, `ExperienceSection.tsx`, and `EducationSection.tsx`.
- **Verification:** Passed **54/54** `node:test` specs (including `src/components/ui/ui.test.ts` validating variants and `THIRD_PARTY_LICENSES.md` package parity), `vite build`, `tsc --noEmit`, and headless Chromium inspection across `1440px` and `360px` Light/Dark modes with `0` console errors.

## Template Suite Expansion — 15 Templates (2026-12-05)

### Five New Commercial-Grade Templates
- Expanded `TemplateId` and `TEMPLATE_DEFINITIONS` (`src/lib/resume/types.ts`) from **10** to **15** templates balanced evenly across **5 Professional**, **5 Modern**, and **5 Creative** layouts:
  1. **Monarch Executive (`monarch`)**: Monogram initials emblem (`getInitials`) or portrait, double-ruled letterhead, left-accented Executive Mandate summary ribbon, 3-column Core Competencies grid, and reverse-chronological career rows.
  2. **Berlin Chronology (`berlin`)**: Dedicated left chronological date/location rail paired with a continuous timeline spine and milestone dots, plus a clean bottom skills/languages/credentials grid.
  3. **Vanguard Split (`vanguard`)**: Full-width tinted masthead banner with stacked contact border column and an asymmetric 65/35 two-column layout featuring 5-dot language ratings and competence chips.
  4. **Atelier Editorial (`atelier`)**: Magazine serif masthead (`var(--font-serif)`), pull-quote summary, inverted dark `Contact Dossier` card, and numbered career entries (`01.`, `02.`).
  5. **Prism Modular (`prism`)**: Accent top ribbon, tinted modular header card, hairline bento experience/education/project cards, and adaptive single/two-column grids.
- Registered all 5 templates in `ResumeDocument.tsx`, created bespoke miniature wireframe thumbnails in `TemplateMiniThumbnail.tsx`, added `monarch` and `berlin` to `SINGLE_COLUMN_ATS_TEMPLATES` in `ats-score.ts`, and updated template counts across brand metadata and marketing pages.

## Template Suite Expansion to 24 Layouts & Live Preview Cards (2026-12-05)

### Nine Additional Commercial Layouts (8 Professional · 8 Modern · 8 Creative)
- Added 9 new templates to `TemplateId`, `TEMPLATE_DEFINITIONS`, and `ResumeDocument.tsx`:
  - **Professional:** `Prestige Right-Rail` (`prestige`), `Horizon Banner` (`horizon`), `Meridian Corporate` (`meridian`, ATS single-column).
  - **Modern:** `Engage Ribbon` (`engage`, ATS single-column with subtle contour lines), `Apex Enterprise` (`apex`), `Nova Framed` (`nova`, ATS single-column hairline modules).
  - **Creative:** `Obsidian Rail` (`obsidian`), `Verve Bold Rail` (`verve`), `Noir Obsidian` (`noir`, full-bleed dark portfolio canvas).
- Upgraded `TemplateMiniThumbnail.tsx` (`DesignStudioPanel.tsx` & `TemplateGallery.tsx`) from abstract wireframes to real memoized `ScaledResumeSheet` live preview cards reflecting the active resume content and accent color.
- Rebalanced `TemplatesPage.tsx`, `TemplateShowcaseSection.tsx`, and `TemplateGallery.tsx` to clean 4-column grids (`8` per category = zero orphan cards across All, Professional, Modern, and Creative tabs) with uniform card heights and fixed preview frame ratios.



