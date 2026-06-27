import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
// Bundle the worker alongside the app so its version always matches the
// installed pdfjs-dist. (Replaces a hardcoded CDN URL that would silently
// drift out of sync with package.json.)
import PdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { pageItemsToText } from "./pdfText";

GlobalWorkerOptions.workerSrc = PdfWorker;

/** Largest PDF we'll attempt to read in the browser. */
export const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB

/** User-facing failure (wrong type, too big, unreadable PDF). */
export class PdfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PdfError";
  }
}

export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(reader.error ?? new Error("Could not read file"));
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.readAsArrayBuffer(file);
  });
}

/** Reject anything that isn't a sensibly-sized PDF before pdfjs touches it. */
export function assertValidPdf(file: File): void {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) throw new PdfError("That doesn't look like a PDF file.");
  if (file.size === 0) throw new PdfError("That file is empty.");
  if (file.size > MAX_PDF_BYTES) {
    const mb = Math.round(MAX_PDF_BYTES / 1024 / 1024);
    throw new PdfError(`That PDF is too large (max ${mb} MB).`);
  }
}

/**
 * Extract text from every page of a PDF.
 * @param onProgress called after each page with (pageNumber, totalPages).
 */
export async function extractTextFromPdf(
  data: ArrayBuffer,
  onProgress?: (page: number, totalPages: number) => void,
): Promise<string> {
  let pdf;
  try {
    pdf = await getDocument({ data }).promise;
  } catch {
    throw new PdfError(
      "This PDF could not be opened — it may be corrupt or password-protected.",
    );
  }
  try {
    const { numPages } = pdf;
    const pages: string[] = [];
    for (let n = 1; n <= numPages; n++) {
      const page = await pdf.getPage(n);
      const { items } = await page.getTextContent();
      pages.push(pageItemsToText(items));
      onProgress?.(n, numPages);
    }
    return pages.join("\n\n").trim();
  } finally {
    void pdf.destroy();
  }
}
