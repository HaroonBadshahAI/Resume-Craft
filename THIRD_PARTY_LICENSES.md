# Third-Party Licenses

ResumeCraft uses **100% free, commercially permissive open-source software, fonts, icons, and client-side processing libraries**. No paid APIs, commercial SDKs, tracking scripts, or server-side SaaS dependencies are used anywhere in this repository.

## Policy Summary

- **Allowed license families:** MIT, Apache-2.0, ISC, BSD-2-Clause, BSD-3-Clause, SIL Open Font License 1.1 (`OFL-1.1`).
- **Dual-licensed dependencies:** `jszip` (`MIT OR GPL-3.0-or-later`) is used strictly under the **MIT** license option.
- **Zero-cost runtime:** All PDF parsing, DOCX extraction, client-side OCR, ATS scoring, and PDF export execute locally in the user's browser.

---

## Runtime Dependencies

| Package | Installed Version | License (SPDX) | Purpose |
| --- | --- | --- | --- |
| `@radix-ui/react-dialog` | `1.3.2` | `MIT` | Accessible modal dialog primitives (focus trap, Escape, ARIA) |
| `@radix-ui/react-tabs` | `1.2.2` | `MIT` | Accessible keyboard-navigable tablist & tabpanel primitives |
| `@tailwindcss/vite` | `4.3.5` | `MIT` | Tailwind CSS v4 Vite integration plugin |
| `@vitejs/plugin-react` | `6.3.0` | `MIT` | React Fast Refresh & JSX build integration for Vite |
| `clsx` | `2.1.1` | `MIT` | Conditional class name builder |
| `date-fns` | `4.4.0` | `MIT` | Deterministic date parsing & formatting helpers |
| `html2canvas-pro` | `2.6.3` | `MIT` | DOM-to-canvas rendering support |
| `jspdf` | `4.2.1` | `MIT` | Client-side PDF generation & searchable text/link annotations |
| `jszip` | `3.10.2` | `(MIT OR GPL-3.0-or-later)` | ZIP archive inspection for DOCX XML layout extraction (used under `MIT`) |
| `lucide-react` | `0.546.0` | `ISC` | Open-source UI icon library |
| `mammoth` | `1.13.0` | `BSD-2-Clause` | Client-side `.docx` Word document text/HTML conversion |
| `motion` | `12.43.0` | `MIT` | Respectful UI transitions (`MotionConfig reducedMotion="user"`) |
| `pdfjs-dist` | `6.5.438` | `Apache-2.0` | Mozilla PDF.js client-side PDF coordinate/text parsing & rendering |
| `react` | `19.3.1` | `MIT` | UI component runtime |
| `react-dom` | `19.3.1` | `MIT` | React DOM renderer |
| `tailwind-merge` | `3.7.0` | `MIT` | Conflict-free Tailwind CSS class merging (`cn()`) |
| `tesseract.js` | `7.0.0` | `Apache-2.0` | Client-side WebAssembly OCR engine for scanned PDFs/images |
| `vite` | `8.3.7` | `MIT` | Frontend build bundler and local dev server |
| `zustand` | `5.1.0` | `MIT` | Lightweight browser state management for Builder studio |

---

## Development & Build Dependencies

| Package | Installed Version | License (SPDX) | Purpose |
| --- | --- | --- | --- |
| `@types/node` | `22.20.5` | `MIT` | Node.js TypeScript type definitions for scripts and tests |
| `@types/react` | `19.3.0` | `MIT` | TypeScript definitions for React |
| `@types/react-dom` | `19.3.0` | `MIT` | TypeScript definitions for React DOM |
| `autoprefixer` | `10.6.2` | `MIT` | PostCSS vendor prefixing |
| `esbuild` | `0.25.12` | `MIT` | Fast JS/TS bundling inside Vite |
| `tailwindcss` | `4.3.5` | `MIT` | Utility-first CSS framework |
| `tsx` | `4.23.15` | `MIT` | TypeScript execution for `node:test` suites |
| `typescript` | `7.0.2` | `Apache-2.0` | Static type checking (`tsc --noEmit`) |

---

## Typography & Local Assets

| Asset | Source | License (SPDX) | Purpose |
| --- | --- | --- | --- |
| `Bricolage Grotesque` | Google Fonts / Fontsource | `OFL-1.1` | Editorial display headings |
| `Plus Jakarta Sans` | Google Fonts / Fontsource | `OFL-1.1` | Primary UI & resume body typography |
| `Cormorant Garamond` | Google Fonts / Fontsource | `OFL-1.1` | Formal serif resume template typography |
| `JetBrains Mono` | Google Fonts / Fontsource | `OFL-1.1` | Technical resume template & tabular score readouts |
| Tesseract `eng.traineddata` | `tesseract-ocr/tessdata_fast` | `Apache-2.0` | Local English OCR trained model cached in `public/tesseract/` |
