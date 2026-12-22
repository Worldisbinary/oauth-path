"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Clock, RotateCcw, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/badge";
import { ACTOR_META } from "@/lib/labels";
import { loadProgress, saveProgress } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { GuideStep } from "@/types/guide";

export function SetupChecklist({ slug, steps }: { slug: string; steps: GuideStep[] }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setDone(loadProgress(slug));
    setHydrated(true);
  }, [slug]);

  useEffect(() => {
    if (hydrated) saveProgress(slug, done);
  }, [done, hydrated, slug]);

  const completed = useMemo(
    () => steps.filter((_, index) => done[String(index)]).length,
    [done, steps],
  );
  const pct = steps.length === 0 ? 0 : Math.round((completed / steps.length) * 100);

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-zinc-900">Your progress</span>
            <span className="tabular-nums text-zinc-500">
              {completed} of {steps.length} steps
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        {completed > 0 ? (
          <button
            type="button"
            onClick={() => setDone({})}
            className="btn-ghost !px-2.5 !py-1.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset progress
          </button>
        ) : null}
      </div>

      <ol className="space-y-3">
        {steps.map((step, index) => {
          const key = String(index);
          const isDone = Boolean(done[key]);
          const actor = ACTOR_META[step.actor];
          return (
            <li
              key={step.title}
              className={cn(
                "card p-4 transition-colors sm:p-5",
                isDone && "border-emerald-200 bg-emerald-50/30",
              )}
            >
              <div className="flex gap-3.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  aria-label={`Mark step ${index + 1} ${isDone ? "incomplete" : "complete"}`}
                  onClick={() => setDone((prev) => ({ ...prev, [key]: !prev[key] }))}
                  className={cn(
                    "focus-ring mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                    isDone
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-zinc-300 bg-white text-transparent hover:border-zinc-500",
                  )}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium tabular-nums text-zinc-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3
                      className={cn(
                        "text-[15px] font-semibold tracking-tight text-zinc-900",
                        isDone && "text-zinc-500 line-through decoration-zinc-300",
                      )}
                    >
                      {step.title}
                    </h3>
                    <Badge tone={actor.tone}>{actor.label}</Badge>
                    {step.minutes ? (
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                        <Clock className="h-3 w-3" />~{step.minutes} min
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">{step.detail}</p>

                  <div className="mt-3 rounded-lg border border-zinc-100 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-700">
                    <span className="label-caps mr-2">Expected outcome</span>
                    {step.outcome}
                  </div>

                  {step.gotcha ? (
                    <div className="mt-2 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
                      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      <span>
                        <span className="font-semibold">Gotcha: </span>
                        {step.gotcha}
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
