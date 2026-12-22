"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Loader2, Search } from "lucide-react";

const SUGGESTIONS = ["HubSpot", "Stripe", "Linear", "Airtable", "Shopify", "Zoom"];

export function AgentSearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);

  const go = (app: string) => {
    const trimmed = app.trim();
    if (!trimmed) return;
    setPending(true);
    router.push(`/generate?app=${encodeURIComponent(trimmed)}&run=1`);
  };

  return (
    <div className="w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          go(value);
        }}
        className="group relative"
      >
        <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-r from-indigo-200 via-zinc-200 to-emerald-200 opacity-60 blur-[2px] transition-opacity group-focus-within:opacity-100" />
        <div
          className={`relative flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white shadow-sm ${
            compact ? "p-1.5" : "p-2"
          }`}
        >
          <Search className="ml-2.5 h-5 w-5 shrink-0 text-zinc-400" />
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Enter any app name or website…"
            aria-label="App name or website"
            autoComplete="off"
            spellCheck={false}
            maxLength={120}
            className="h-10 w-full min-w-0 bg-transparent text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400"
          />
          <button type="submit" disabled={pending || value.trim().length < 2} className="btn-primary h-10 shrink-0 !px-4">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span className="hidden sm:inline">Generate guide</span>
            <ArrowRight className="h-4 w-4 sm:hidden" />
          </button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-zinc-500">Try:</span>
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => go(suggestion)}
            className="focus-ring rounded-full border border-zinc-200 bg-white/70 px-2.5 py-1 text-xs text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
