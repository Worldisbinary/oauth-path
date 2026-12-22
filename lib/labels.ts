import type { ApprovalSpeed, Confidence, Difficulty, OAuthGuide } from "@/types/guide";

export const site = {
  name: "OAuth Path",
  description:
    "A library of researched OAuth app setup guides and a live agent that writes one for any app you name.",
  repoUrl: process.env.NEXT_PUBLIC_REPO_URL || "",
};

export type Tone = "zinc" | "emerald" | "amber" | "rose" | "indigo" | "violet" | "sky";

export const DIFFICULTY_META: Record<Difficulty, { label: string; tone: Tone; dot: string }> = {
  easy: { label: "Easy", tone: "emerald", dot: "bg-emerald-500" },
  medium: { label: "Medium", tone: "amber", dot: "bg-amber-500" },
  hard: { label: "Hard", tone: "rose", dot: "bg-rose-500" },
};

export const CONFIDENCE_META: Record<Confidence, { label: string; tone: Tone; hint: string }> = {
  verified: {
    label: "Verified",
    tone: "emerald",
    hint: "A human walked the real developer portal and confirmed these claims.",
  },
  "docs-based": {
    label: "Docs-Based",
    tone: "sky",
    hint: "Assembled from official documentation, not exercised end to end.",
  },
  uncertain: {
    label: "Uncertain",
    tone: "amber",
    hint: "Meaningful gaps remain. Treat this as a starting point only.",
  },
};

export const APPROVAL_META: Record<ApprovalSpeed, { label: string; tone: Tone }> = {
  instant: { label: "Instant", tone: "emerald" },
  "review-required": { label: "Review required", tone: "violet" },
};

export const RECOMMENDATION_META: Record<
  OAuthGuide["decision"]["recommendation"],
  { label: string; tone: Tone }
> = {
  managed: { label: "Use managed OAuth", tone: "emerald" },
  custom: { label: "Bring your own OAuth app", tone: "indigo" },
  either: { label: "Either works — decide below", tone: "amber" },
};

export const ACTOR_META: Record<OAuthGuide["steps"][number]["actor"], { label: string; tone: Tone }> = {
  agent: { label: "Agent", tone: "indigo" },
  human: { label: "Human", tone: "amber" },
  either: { label: "Agent or human", tone: "zinc" },
};

export const FREQUENCY_META: Record<OAuthGuide["blockers"][number]["frequency"], { label: string; tone: Tone }> = {
  common: { label: "Common", tone: "rose" },
  occasional: { label: "Occasional", tone: "amber" },
  rare: { label: "Rare", tone: "zinc" },
};

export const SENSITIVITY_META: Record<OAuthGuide["config"]["scopes"][number]["sensitivity"], { label: string; tone: Tone }> = {
  low: { label: "Low", tone: "emerald" },
  medium: { label: "Medium", tone: "amber" },
  high: { label: "High", tone: "rose" },
};
