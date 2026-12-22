"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileQuestion, Sparkles } from "lucide-react";
import { GuideView } from "@/components/guide-view";
import { loadLocalGuide, readSharePayload, saveLocalGuide } from "@/lib/share";
import type { OAuthGuide } from "@/types/guide";

type State = "loading" | "ready" | "missing";

/**
 * Live-generated guides are never stored on a server. They live in the browser
 * that generated them, or they travel compressed in the share link's hash.
 */
export function LiveGuideLoader({ slug, fallback }: { slug: string; fallback?: OAuthGuide }) {
  const [guide, setGuide] = useState<OAuthGuide | null>(null);
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    const shared = readSharePayload();
    if (shared) {
      saveLocalGuide(shared);
      setGuide(shared);
      setState("ready");
      return;
    }

    const local = loadLocalGuide(slug);
    if (local) {
      setGuide(local);
      setState("ready");
      return;
    }

    if (fallback) {
      setGuide(fallback);
      setState("ready");
      return;
    }

    setState("missing");
  }, [slug, fallback]);

  if (state === "loading") {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 pb-10 pt-8 sm:px-6">
        <div className="h-4 w-32 animate-pulse rounded bg-zinc-200" />
        <div className="mt-8 flex items-center gap-4">
          <div className="h-12 w-12 animate-pulse rounded-lg bg-zinc-200" />
          <div className="space-y-2">
            <div className="h-7 w-56 animate-pulse rounded bg-zinc-200" />
            <div className="h-4 w-40 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
        <div className="mt-10 h-48 animate-pulse rounded-xl border border-zinc-200 bg-white" />
      </main>
    );
  }

  if (state === "missing" || !guide) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-20 text-center sm:px-6">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500">
          <FileQuestion className="h-5 w-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-zinc-900">This live guide is not on this device</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-600">
          Live-generated guides are never stored on a server. They are saved in the browser that generated them, or
          carried inside the share link itself. If someone sent you this URL, ask them to use{" "}
          <span className="font-medium text-zinc-800">Share link</span> or send the Markdown export instead.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link href="/generate" className="btn-primary">
            <Sparkles className="h-4 w-4" />
            Generate a new guide
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/" className="btn-secondary">
            Browse the library
          </Link>
        </div>
      </main>
    );
  }

  return <GuideView guide={guide} />;
}
