# Extract Text From PDF

A small React + TypeScript + Vite app that extracts text from PDF files entirely
in the browser using [`pdfjs-dist`](https://github.com/mozilla/pdf.js). Nothing is
uploaded to a server — the file is read locally and parsed client-side.

## Features

- Upload a PDF via the file picker **or** drag-and-drop (keyboard accessible)
- Real, page-by-page progress driven by the actual extraction (not a fake timer)
- Per-page text with line breaks preserved (`hasEOL`)
- Clear error states for non-PDF, oversized (> 50 MB), corrupt, or
  password-protected files
- Copy the result to the clipboard
- The pdfjs worker is **bundled** with the app — no runtime CDN dependency, and
  its version can never drift from the installed `pdfjs-dist`

## Project Structure

- `src/util/file.ts` — extraction core: `extractTextFromPdf` (with progress
  callback), `readFileAsArrayBuffer`, `assertValidPdf`, and the pure
  `pageItemsToText` helper. Sets up the bundled worker.
- `src/util/file.test.ts` — unit tests for the text-joining logic.
- `src/components/TextExtractor.tsx` — the UI (upload, progress, results, errors).
- `src/components/ui/` — small shadcn-style primitives (`Button`, `Card`, `Progress`).
- `src/styles.css` — Tailwind v4 + design tokens.
- `vite.config.ts` — Vite config (React SWC + Tailwind plugins).

## Getting Started

### Prerequisites

- Node.js >= 18 (required by Vite 6)
- pnpm (or npm)

### Install

```bash
pnpm install
```

### Develop

```bash
pnpm dev
```

Visit `http://localhost:5173`.

### Test

```bash
pnpm test
```

### Lint

```bash
pnpm lint
```

### Build & preview

```bash
pnpm build
pnpm preview
```

## Notes

- Scanned PDFs (images, no text layer) will extract no text — the UI says so
  rather than showing an empty box. OCR is out of scope.
- The 50 MB cap lives in `MAX_PDF_BYTES` in `src/util/file.ts`.
