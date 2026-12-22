"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Download, Link2 } from "lucide-react";
import { copyText } from "@/components/copy-button";
import { guideToMarkdown, markdownFilename } from "@/lib/markdown";
import { buildShareUrl } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { OAuthGuide } from "@/types/guide";

type Feedback = { kind: "link" | "markdown"; message: string; ok: boolean } | null;

export function ShareActions({ guide, className }: { guide: OAuthGuide; className?: string }) {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [justCopied, setJustCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const flash = (next: Feedback) => {
    setFeedback(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback(null), 3200);
  };

  const handleShare = async () => {
    const url = buildShareUrl(guide, window.location.origin);

    // Very long payloads get truncated by some chat clients. Fall back to Markdown.
    if (url.length > 30_000) {
      const ok = await copyText(guideToMarkdown(guide));
      flash({
        kind: "markdown",
        ok,
        message: ok
          ? "This guide is too large for a URL — Markdown copied to clipboard instead."
          : "Could not copy. Use Download Markdown instead.",
      });
      return;
    }

    const ok = await copyText(url);
    if (!ok) {
      flash({ kind: "link", ok: false, message: "Clipboard is blocked in this browser. Use Download Markdown." });
      return;
    }
    setJustCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustCopied(false), 2000);
    flash({
      kind: "link",
      ok: true,
      message:
        guide.generatedBy === "live-agent"
          ? "Shareable link copied — the guide is encoded in the link itself."
          : "Shareable link copied.",
    });
  };

  const handleDownload = () => {
    const markdown = guideToMarkdown(guide);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = markdownFilename(guide);
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    flash({ kind: "markdown", ok: true, message: "Markdown guide downloaded." });
  };

  return (
    <div className={cn("flex flex-col items-end gap-1.5", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleShare} className="btn-secondary">
          {justCopied ? <Check className="h-4 w-4 text-emerald-600" /> : <Link2 className="h-4 w-4" />}
          {justCopied ? "Link copied" : "Share link"}
        </button>
        <button type="button" onClick={handleDownload} className="btn-primary">
          <Download className="h-4 w-4" />
          Download Markdown
        </button>
      </div>
      {feedback ? (
        <p
          role="status"
          className={cn("text-xs", feedback.ok ? "text-emerald-700" : "text-rose-700")}
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
