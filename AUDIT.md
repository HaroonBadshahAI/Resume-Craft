# ResumeCraft Codebase Audit (`AUDIT.md`)

**Date:** 2026-12-04  
**Scope:** Full technical & UX audit of the existing ResumeCraft application before expanding into the complete multi-page, static-first, 100% free website.

---

## 1. Current Architecture Inventory

### 1.1 Tech Stack & Dependencies (`package.json`)
- **Framework & Build:** React `19.0.1`, Vite `8.3.0`, TypeScript `7.0.2`, Tailwind CSS `v4.3.3` (`@tailwindcss/vite`).
- **State Management:** Zustand `5.1.0` (`src/lib/resume/store.ts`) persisted in browser `localStorage` (`resumecraft_state_v1` in `src/lib/resume/storage.ts`).
- **UI & Motion:** `lucide-react` `0.546.0`, `motion` `12.23.24` (installed, minimal usage in Builder so far).
- **Document Export & Import:**
  - Export: `html2canvas-pro` `2.6.3` + `jspdf` `4.2.1` (dynamically imported inside `exportResumeToPdf()`).
  - Import: `pdfjs-dist` `6.5.438`, `tesseract.js` `7.0.0` (with local `eng.traineddata`), `mammoth` `1.13.0`, `jszip` `3.10.2`, `date-fns` `4.4.0`.
- **Unused Legacy Dependencies in `package.json`:**
  - `@google/genai`, `express`, `@types/express`, and `dotenv` are listed in `package.json` despite zero server code and zero AI runtime calls. Should be removed during dependency cleanup so the bundle and lockfile reflect the 100% client-side, zero-backend product model.

### 1.2 Directory & File Overview
- **Entry & Shell:** `index.html`, `src/main.tsx`, `src/index.css`, `src/App.tsx` (single-screen workspace shell, no URL router yet).
- **Core State & Domain Logic (`src/lib/resume/`):**
  - `types.ts`: Canonical `ResumeData` schema, `TEMPLATE_DEFINITIONS` (10 templates across `professional`, `modern`, `creative`), `ACCENT_COLORS` (12 presets), `DEFAULT_SECTION_ORDER`.
  - `store.ts`: `useResumeStore` (CRUD for personal info, custom links, photo settings, summary, section order, experience, education, skills, languages, projects, certifications; sample/starter preset loaders; rule-based writing helpers).
  - `storage.ts`: Versioned `localStorage` persistence (`resumecraft_state_v1`), `normalizeResumeData()`, canvas-based image resize/compression (`processUploadedPhoto`). Currently stores **1 active resume slot** (requested target: up to 3 local resumes + JSON backup export/import + clear data).
  - `sample-data.ts`: Ayesha Khan default profile + `READY_TO_USE_STARTER_RESUMES` (5 role-tailored starters).
  - `ats-score.ts`: Deterministic 4-pillar ATS scorer + Job Description keyword matcher + progressive Critical/Suggestion categorization with Fix targets.
  - `writing-assistant.ts`: Rule-based summary generator, action-verb bullet improver, and role-based skill suggestions.
  - `pdf-export.ts`: Off-screen unscaled A4 capture (`794×1123px`), page break slicing, invisible selectable text layer, and clickable link overlays.
  - `color-utils.ts` & `social-links.ts`: WCAG contrast palette derivation and social platform detection.
  - `import/`: Multi-format, zero-AI import pipeline (`pdf-extractor.ts`, `docx-extractor.ts`, `text-extractor.ts`, `resume-parser.ts`, `date-normalizer.ts`, `resume-merger.ts`, etc.) with 34 existing unit tests passing via `tsx --test`.
- **Builder UI (`src/components/resume/`):**
  - `editor/`: `ResumeEditor.tsx`, `PersonalSection.tsx`, `SummarySection.tsx`, `ExperienceSection.tsx`, `EducationSection.tsx`, `SkillsSection.tsx`, `LanguagesSection.tsx`, `ProjectsSection.tsx`, `CertificationsSection.tsx`.
  - Workspace panels & modals: `DesignStudioPanel.tsx`, `ATSReadiness.tsx`, `ResumePreview.tsx`, `FullPreviewOverlay.tsx`, `ResumeDocument.tsx`, `TemplateGallery.tsx`, `TemplateMiniThumbnail.tsx`, `ImportResumeDialog.tsx`, `ImportReview.tsx`, `ImportDiagnosticsDrawer.tsx`, `PhotoUploader.tsx`, `AccentColorPicker.tsx`, `ConfirmDialog.tsx`, `ToastViewport.tsx`.
  - Templates (`src/components/resume/templates/`): `ModernTemplate`, `ClassicTemplate`, `MinimalTemplate`, `CreativeTemplate`, `ExecutiveTemplate`, `HarvardTemplate`, `TechTemplate`, `SwissTemplate`, `NordicTemplate`, `MetroTemplate`, `ProfilePortrait`, and `shared/template-helpers.ts` + `shared/TemplatePrimitives.tsx`.

---

## 2. Gap Analysis: Current App vs. Master Specification

| Area | Current State | Missing / Required Work |
| --- | --- | --- |
| **Routing & Pages** | Single-screen Builder only at `/` | Multi-route navigation: `/`, `/builder`, `/templates`, `/templates/:slug`, `/examples`, `/examples/:slug`, `/guides`, `/guides/:slug`, `/preview`, `/about`, `/contact`, `/privacy`, `/terms`, and branded `404`. |
| **Brand & Design System** | Hardcoded `"ResumeCraft"` strings & light-only `#F8FAFC` / `#4F46E5` styles | Centralized `src/config/brand.ts`; Ink & Indigo CSS variables (`#3B5BDB`, `#12B886`, `#F59F00`, `#E03131`, `#FAFAF7`/`#0B1020`); dark/light/system theme toggle; marketing navbar + footer. |
| **Landing & SEO Pages** | None (opens straight into Builder) | Conversion-focused `/` landing page (hero + interactive live preview, bento features, 10-template showcase, ATS showcase, FAQ, footer CTA) + filterable galleries + 5+ full career guides. |
| **Local Privacy & Storage UX** | Single `resumecraft_state_v1` slot; no backup UI | Up to 3 local resume slots switcher in Builder; "Export backup (.json)", "Import backup", "Clear my data"; visible "Saved only on this device" trust badge. |
| **Bundle Performance** | Single main JS chunk (`index-*.js`) is **1,008 KB** (500 KB+ Vite warning) | Route-level and modal-level code splitting (`React.lazy` / dynamic imports) so landing & content routes stay fast and lightweight. |
| **Global CSS (`src/index.css`)** | `html, body, #root` locked to `height: 100dvh; overflow: hidden;` | Marketing/content pages need normal document scrolling while `/builder` retains an app-shell viewport height layout. |

---

## 3. Bugs, Risks & Edge Cases Identified

### Critical Builder Bugs (Fixed in Phase 1)
1. **PDF Export Drops Right-Sidebar Background (`NordicTemplate`):**  
   `src/lib/resume/pdf-export.ts` previously sampled pixel `(16 * scale, measuredHeight - 20)` as `leftEdgeColor` and always painted `fillRect(0, 0, sidebarWidthPx * scale, pageCanvas.height)`. On `NordicTemplate`, `[data-pdf-sidebar="true"]` sits on the **right** (`255px`), so page 2+ lost its tinted sidebar background completely.  
   *Fix:* Read `[data-pdf-sidebar]` exact horizontal bounds (`leftPx`, `widthPx`) and computed `backgroundColor` relative to the document root so both left (`Modern`) and right (`Nordic`) sidebars render across every page.
2. **PDF Multi-Page Slicing & Page 2+ Margin Crowding:**  
   - Page 2+ painted `sourceY` at `destY = 0` with zero top breathing space, crowding headings/text against the top paper edge.
   - `computePageSlices()` filtered out blocks taller than `pageHeight * 0.75` and only checked `[data-pdf-block]` on job/degree cards, not individual `<li>` bullets or `NordicTemplate` sidebar groups—risking mid-line horizontal text cuts inside tall job roles.
   *Fix:* Export pure `computePageSlicesFromBounds()`, add clean continuation top/bottom margins for multi-page captures while keeping `visualTextLayer` Y coordinates aligned, add `data-pdf-block` to bullet `<li>` rows in `ResumeBulletList` and sidebar blocks in `NordicTemplate`, and support dynamic `pageCount` boundary guides in `ResumeDocument.tsx`.
3. **PDF Text Layer Non-Latin1 Dropping & Missing Clickable Links:**  
   - `normalizePdfTextEncoding()` turned all codepoints outside `\x20-\xFF` into spaces, stripping accented Latin-Extended letters (`Ł`, `Š`, `Č`) and currency signs (`€`, `₹`).
   - `TemplatePrimitives.tsx` rendered emails/URLs as `<span>` instead of `<a href>`, so `collectVisualTextRunsAndLinks()` found 0 links and exported PDFs had no clickable mailto/web links.
   *Fix:* Normalize Unicode `NFKD` + Latin-Extended ASCII folding + `EUR`/`INR` currency mapping before WinAnsi filtering, and render contact links as `<a href>` with `pointer-events-none` on the sheet so preview clicks don't navigate away while exported PDFs embed real clickable links.
4. **Template Switching Permanently Hides User Photo (`src/lib/resume/store.ts`):**  
   `setTemplate()` forced `photoSettings.visible = template === 'minimal' ? false : prev.photoSettings.visible`, so cycling past `Minimal ATS` (e.g., in `FullPreviewOverlay` or `DesignStudioPanel`) permanently erased `photoSettings.visible` when returning to `Modern` or `Executive`.  
   *Fix:* Preserve `prev.photoSettings.visible` across template switches so users never lose photo visibility when browsing templates.
5. **Template Parity & Overflow Issues Across 10 Templates:**  
   - `HarvardTemplate`, `TechTemplate`, `SwissTemplate`, `NordicTemplate`, and `MetroTemplate` lacked `whitespace-pre-line` on `summary`, collapsing multi-paragraph summaries.
   - `CreativeTemplate`, `TechTemplate`, `SwissTemplate`, `NordicTemplate`, and `MetroTemplate` fabricated placeholder titles (`"Creative Professional"`, `"Software & Systems Engineer"`, etc.) when `personal.jobTitle` was empty.
   - Long project URLs/headings across templates risked pushing flex/grid columns past `794px` without `min-w-0` / `break-all` / `flex-wrap`.

### Performance, Crawler & Hygiene Risks (Addressed in Phases 2–9)
- **Large Initial JS Chunk:** `npm run build` outputs `dist/assets/index-*.js` at **1,008.70 KB** (295 KB gzip) because all Builder panels, templates, and modals load eagerly.
- **Zero Git Repository:** `.git` is not initialized in the workspace directory, so phase progress will be logged cleanly in `CHANGELOG.md` and `AUDIT.md` (with commit messages noted if git is initialized later).
- **Crawler HTML Visibility (Section 4 Analysis):**
  - `index.html` currently renders an empty `<div id="root"></div>` with client-side JS hydration only. Search crawlers or social scrapers that do not execute client JS see zero body content and generic `/` metadata on deep routes.
  - **Least-Invasive SSG/Prerender Proposal for Vite 8:** Keep Vite 8's fast static SPA build (`vite build`), add a small post-build Node/React prerender script (`vite build --ssr src/entry-server.tsx` or `react-dom/server` `renderToString` + per-route head metadata injection) that emits static pre-rendered `dist/<route>/index.html` snapshots for `/`, `/templates`, `/templates/:slug`, `/examples`, `/examples/:slug`, `/guides`, `/guides/:slug`, `/about`, `/contact`, `/privacy`, `/terms`, and `/builder`—zero backend required, 100% Vercel static compatible, and hydrates cleanly via `ReactDOM.hydrateRoot`.

---

## 4. Phased Delivery Plan

1. **Phase 1 (Current):** Complete `AUDIT.md`, fix Builder PDF export (sidebars, multi-page padding, clickable links, Latin-Extended text layer), multi-page guides, template-switch photo state preservation, and 10-template parity/overflow fixes; add unit tests & verify live.
2. **Phase 2:** Centralize `src/config/brand.ts`, implement Ink & Indigo theme tokens + dark/light system switcher, relax global `html/body` scroll rules for multi-page layout, and configure route structure (`/` landing + `/builder` + route scaffolding).
3. **Phase 3:** Build the Landing Page (`/`) with live interactive preview, bento features, 10-template showcase, ATS highlight, trust metrics, and FAQ.
4. **Phase 4:** Build Templates (`/templates`, `/templates/:slug`) and Examples (`/examples`, `/examples/:slug`) pages with live previews and one-click "Use this template/example" handoff into `/builder`.
5. **Phase 5:** Build Guides (`/guides`, `/guides/:slug` with 5+ deep guides), standalone `/preview`, `/about`, `/contact`, `/privacy`, `/terms`, and `404` pages.
6. **Phase 6:** Add 3-slot local resume switcher, JSON backup export/import, "Clear my data", device-only privacy badge, and expanded role/action-verb/summary helpers inside `/builder`.
7. **Phase 7:** Add route-specific SEO tags, Open Graph/Twitter meta, JSON-LD structured data, `sitemap.xml`, `robots.txt`, and static HTML prerendering.
8. **Phase 8:** Route/modal code splitting, Lighthouse-style performance & WCAG AA contrast audit, keyboard navigation & ARIA polish.
9. **Phase 9:** Final end-to-end verification across desktop & mobile viewports, cleanup, and launch readiness summary.
