// Pure text helpers, deliberately free of any pdfjs import so they can be
// unit-tested in Node (the pdfjs main build needs browser globals like DOMMatrix).

// pdfjs returns text items (with `str`) interleaved with marked-content markers
// (with `type` and no `str`); we only care about the former.
export type PdfTextItem = { str: string; hasEOL: boolean };

/** Join one page's text items, turning end-of-line markers into newlines. */
export function pageItemsToText(
  items: ReadonlyArray<PdfTextItem | { type: string }>,
): string {
  let out = "";
  for (const item of items) {
    if (!("str" in item)) continue; // marked-content marker, not text
    out += item.str + (item.hasEOL ? "\n" : " ");
  }
  return out.replace(/[ \t]+\n/g, "\n").trim();
}
