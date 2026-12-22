import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/badge";
import { APPROVAL_META, CONFIDENCE_META, DIFFICULTY_META } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { GuideSummary } from "@/types/guide";

const TILES = [
  "bg-zinc-900 text-white",
  "bg-indigo-600 text-white",
  "bg-emerald-600 text-white",
  "bg-rose-600 text-white",
  "bg-amber-500 text-white",
  "bg-sky-600 text-white",
  "bg-violet-600 text-white",
];

export function AppTile({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const letters = name
    .replace(/\(.*?\)/g, "")
    .trim()
    .slice(0, 2)
    .toUpperCase();
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash + name.charCodeAt(i) * (i + 7)) % 9973;
  const tile = TILES[hash % TILES.length];
  const sizeClass = size === "lg" ? "h-12 w-12 text-base" : size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  return (
    <span
      aria-hidden
      className={cn("flex shrink-0 items-center justify-center rounded-lg font-semibold tracking-tight", sizeClass, tile)}
    >
      {letters}
    </span>
  );
}

export function GuideCard({ guide }: { guide: GuideSummary }) {
  const difficulty = DIFFICULTY_META[guide.difficulty];
  const approval = APPROVAL_META[guide.approvalSpeed];
  const confidence = CONFIDENCE_META[guide.confidence];

  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="card card-hover focus-ring group flex flex-col p-5"
    >
      <div className="flex items-start gap-3">
        <AppTile name={guide.appName} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-[15px] font-semibold tracking-tight text-zinc-900">{guide.appName}</h3>
            <Badge tone={difficulty.tone} dot>
              {difficulty.label}
            </Badge>
          </div>
          <p className="mt-0.5 truncate text-xs text-zinc-500">{guide.category}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900" />
      </div>

      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-zinc-600">{guide.tagline}</p>

      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-zinc-100 pt-4 text-xs">
        <div>
          <p className="flex items-center gap-1.5 text-zinc-500">
            <Clock className="h-3.5 w-3.5" /> Setup
          </p>
          <p className="mt-1 font-medium text-zinc-900">{guide.setupTime}</p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5" /> Approval
          </p>
          <p className="mt-1 line-clamp-2 font-medium leading-snug text-zinc-900" title={guide.approvalTime}>
            {guide.approvalTime}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <Badge tone={approval.tone}>{approval.label}</Badge>
        <Badge tone={guide.managedOAuth ? "emerald" : "rose"} title="Managed OAuth available through Composio">
          {guide.managedOAuth ? "Managed OAuth: Yes" : "Managed OAuth: No"}
        </Badge>
        <Badge tone={confidence.tone} title={confidence.hint}>
          <CheckCircle2 className="h-3 w-3" />
          {confidence.label}
        </Badge>
      </div>
    </Link>
  );
}
