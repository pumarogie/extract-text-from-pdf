"use client";
import type React from "react";
import { useRef, useState } from "react";
import { Button } from "../components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Progress } from "../components/ui/Progress";
import { FileUp, Copy, Check, Trash2, AlertCircle } from "lucide-react";
import {
  assertValidPdf,
  extractTextFromPdf,
  PdfError,
  readFileAsArrayBuffer,
} from "../util/file";

type Status = "idle" | "extracting" | "done" | "error";

export function PdfTextExtractor() {
  const [status, setStatus] = useState<Status>("idle");
  const [fileName, setFileName] = useState("");
  const [progress, setProgress] = useState({ page: 0, total: 0 });
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openPicker = () => fileInputRef.current?.click();

  const reset = () => {
    setStatus("idle");
    setFileName("");
    setProgress({ page: 0, total: 0 });
    setText("");
    setError("");
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const extract = async (file: File) => {
    setCopied(false);
    try {
      assertValidPdf(file);
    } catch (err) {
      setStatus("error");
      setFileName(file.name);
      setError(err instanceof PdfError ? err.message : "Invalid file.");
      return;
    }

    setStatus("extracting");
    setFileName(file.name);
    setText("");
    setError("");
    setProgress({ page: 0, total: 0 });

    try {
      const data = await readFileAsArrayBuffer(file);
      const result = await extractTextFromPdf(data, (page, total) =>
        setProgress({ page, total }),
      );
      setText(result);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof PdfError
          ? err.message
          : "Something went wrong while reading that PDF.",
      );
    }
  };

  const onFiles = (files: FileList | null | undefined) => {
    const file = files?.[0];
    if (file) void extract(file);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (status === "extracting") return;
    onFiles(e.dataTransfer.files);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Couldn't copy to clipboard.");
    }
  };

  const isExtracting = status === "extracting";
  const percent =
    progress.total > 0 ? Math.round((progress.page / progress.total) * 100) : 0;

  return (
    <div className="container mx-auto py-10 px-4">
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">PDF Text Extractor</CardTitle>
          <p className="text-muted-foreground">
            Extract text from PDF files directly in your browser
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            role="button"
            tabIndex={isExtracting ? -1 : 0}
            aria-label="Upload a PDF: drop a file here or press Enter to browse"
            aria-busy={isExtracting}
            onClick={() => !isExtracting && openPicker()}
            onKeyDown={(e) => {
              if (isExtracting) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openPicker();
              }
            }}
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
            className={`border-2 border-dashed rounded-lg p-8 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
              isExtracting
                ? "bg-muted cursor-default"
                : "cursor-pointer hover:bg-muted/50"
            }`}
          >
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => onFiles(e.target.files)}
              className="hidden"
              ref={fileInputRef}
              disabled={isExtracting}
            />
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <FileUp className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="font-medium">
                  {isExtracting
                    ? "Extracting text…"
                    : "Drop your PDF here or click to browse"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {fileName || "Supports PDF files (max 50 MB)"}
                </p>
              </div>
              {!isExtracting && (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    openPicker();
                  }}
                >
                  Select PDF
                </Button>
              )}
              {isExtracting && (
                <div className="w-full max-w-md">
                  <Progress value={percent} className="h-2" />
                  <p className="text-sm text-muted-foreground mt-2">
                    {progress.total > 0
                      ? `Processing page ${progress.page} of ${progress.total}`
                      : "Opening PDF…"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {status === "error" && (
            <div className="flex items-start gap-3 rounded-md border border-destructive/50 bg-destructive/10 p-4 text-destructive">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">Couldn't extract text</p>
                <p className="text-sm">{error}</p>
              </div>
              <Button size="sm" variant="outline" onClick={reset}>
                Try again
              </Button>
            </div>
          )}

          {status === "done" && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-medium">Extracted Text</h3>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={copy}
                    variant="outline"
                    disabled={!text}
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button size="sm" onClick={reset} variant="outline">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                </div>
              </div>
              <div className="border rounded-md p-4 bg-muted/30 h-[300px] overflow-auto">
                {text ? (
                  <pre className="text-sm whitespace-pre-wrap font-mono">
                    {text}
                  </pre>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No selectable text found. This PDF is likely scanned images
                    rather than text.
                  </p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
