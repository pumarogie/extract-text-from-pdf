import { expect, test } from "vitest";
import { pageItemsToText } from "./pdfText";

test("joins items with spaces and turns EOL markers into newlines", () => {
  const items = [
    { str: "Hello", hasEOL: false },
    { str: "world", hasEOL: true },
    { str: "next line", hasEOL: false },
  ];
  expect(pageItemsToText(items)).toBe("Hello world\nnext line");
});

test("skips marked-content markers that carry no text", () => {
  const items = [
    { type: "beginMarkedContent" },
    { str: "real text", hasEOL: false },
    { type: "endMarkedContent" },
  ];
  expect(pageItemsToText(items)).toBe("real text");
});

test("trims trailing whitespace before newlines and at the edges", () => {
  const items = [
    { str: "trailing", hasEOL: false },
    { str: "", hasEOL: true },
    { str: "more", hasEOL: false },
  ];
  expect(pageItemsToText(items)).toBe("trailing\nmore");
});
