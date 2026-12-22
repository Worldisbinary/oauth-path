"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Sparkles, X } from "lucide-react";
import { GuideCard } from "@/components/guide-card";
import { cn } from "@/lib/utils";
import type { ApprovalSpeed, Difficulty, GuideSummary } from "@/types/guide";

type DifficultyFilter = "all" | Difficulty;
type ApprovalFilter = "all" | ApprovalSpeed;

const DIFFICULTY_OPTIONS: { value: DifficultyFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const APPROVAL_OPTIONS: { value: ApprovalFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "instant", label: "Instant" },
  { value: "review-required", label: "Review required" },
];

function PillGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="label-caps mr-1">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={cn(
                "focus-ring rounded-full border px-3 py-1 text-[13px] font-medium transition-colors",
                active
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Library({ guides }: { guides: GuideSummary[] }) {
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("all");
  const [approval, setApproval] = useState<ApprovalFilter>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((guide) => {
      if (difficulty !== "all" && guide.difficulty !== difficulty) return false;
      if (approval !== "all" && guide.approvalSpeed !== approval) return false;
      if (!q) return true;
      const haystack = [guide.appName, guide.category, guide.tagline, ...guide.tags].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [guides, difficulty, approval, query]);

  const isFiltered = difficulty !== "all" || approval !== "all" || query.trim().length > 0;

  return (
    <section id="library" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">Pre-built guides</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Hand-researched from official developer documentation. Each one is labeled Docs-Based and says what has not been tested.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by name or capability"
            aria-label="Filter guides"
            className="focus-ring h-9 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-8 text-sm placeholder:text-zinc-400"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white/60 p-3 lg:flex-row lg:items-center lg:justify-between">
        <PillGroup label="Difficulty" options={DIFFICULTY_OPTIONS} value={difficulty} onChange={setDifficulty} />
        <PillGroup label="Approval speed" options={APPROVAL_OPTIONS} value={approval} onChange={setApproval} />
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
        <span>
          Showing <span className="font-medium text-zinc-900">{filtered.length}</span> of {guides.length} guides
        </span>
        {isFiltered ? (
          <button
            type="button"
            onClick={() => {
              setDifficulty("all");
              setApproval("all");
              setQuery("");
            }}
            className="font-medium text-zinc-600 underline-offset-2 hover:text-zinc-900 hover:underline"
          >
            Reset filters
          </button>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} />
          ))}
        </div>
      ) : (
        <div className="card mt-4 flex flex-col items-center px-6 py-14 text-center">
          <p className="text-sm font-medium text-zinc-900">No pre-built guide matches those filters.</p>
          <p className="mt-1 max-w-sm text-sm text-zinc-600">
            The live agent can research any app on demand and produce the same structured guide.
          </p>
          <Link href="/generate" className="btn-primary mt-5">
            <Sparkles className="h-4 w-4" />
            Generate a live guide
          </Link>
        </div>
      )}

      <div className="card mt-4 flex flex-col items-start gap-4 border-dashed bg-white/50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-zinc-900">Looking for an app that is not here?</p>
            <p className="mt-0.5 text-sm text-zinc-600">
              Name it or paste its website. The live agent drafts a full guide and labels it Docs-Based.
            </p>
          </div>
        </div>
        <Link href="/generate" className="btn-secondary shrink-0">
          Open the live agent
        </Link>
      </div>
    </section>
  );
}
