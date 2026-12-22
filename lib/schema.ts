import { z } from "zod";
import type { OAuthGuide } from "@/types/guide";

const difficulty = z.enum(["easy", "medium", "hard"]);
const approvalSpeed = z.enum(["instant", "review-required"]);
const confidence = z.enum(["verified", "docs-based", "uncertain"]);
const actor = z.enum(["agent", "human", "either"]);
const sensitivity = z.enum(["low", "medium", "high"]);
const sourceKind = z.enum(["official-docs", "portal", "community"]);
const frequency = z.enum(["common", "occasional", "rare"]);

const nonEmpty = z.string().trim().min(1);

export const guideSchema = z.object({
  slug: nonEmpty,
  appName: nonEmpty,
  website: nonEmpty,
  category: nonEmpty,
  tagline: nonEmpty,

  difficulty,
  setupTime: nonEmpty,
  setupMinutes: z.tuple([z.number().int().min(0), z.number().int().min(0)]),
  approvalTime: nonEmpty,
  approvalSpeed,

  confidence,
  generatedBy: z.enum(["hand-verified", "live-agent"]),
  lastVerified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "lastVerified must be YYYY-MM-DD"),

  summary: nonEmpty,
  tags: z.array(nonEmpty).default([]),

  managedOAuth: z.object({
    available: z.boolean(),
    provider: nonEmpty,
    notes: nonEmpty,
    limits: z.string().optional(),
  }),

  decision: z.object({
    recommendation: z.enum(["managed", "custom", "either"]),
    headline: nonEmpty,
    managedWhen: z.array(nonEmpty).min(1),
    customWhen: z.array(nonEmpty).min(1),
  }),

  config: z.object({
    redirectUri: nonEmpty,
    portalUrl: nonEmpty,
    portalLabel: nonEmpty,
    docsUrl: nonEmpty,
    scopes: z
      .array(
        z.object({
          scope: nonEmpty,
          why: nonEmpty,
          sensitivity,
        }),
      )
      .min(1),
    credentials: z.array(nonEmpty).min(1),
  }),

  steps: z
    .array(
      z.object({
        title: nonEmpty,
        detail: nonEmpty,
        outcome: nonEmpty,
        gotcha: z.string().optional(),
        actor,
        minutes: z.number().int().min(0).optional(),
      }),
    )
    .min(3),

  agentHuman: z.object({
    agentCan: z.array(z.object({ task: nonEmpty, detail: nonEmpty })).min(1),
    humanMust: z.array(z.object({ task: nonEmpty, detail: nonEmpty, why: nonEmpty })).min(1),
  }),

  blockers: z
    .array(
      z.object({
        symptom: nonEmpty,
        cause: nonEmpty,
        fix: nonEmpty,
        frequency,
      }),
    )
    .min(1),

  evidence: z.object({
    tested: z.array(z.string()).default([]),
    couldNotVerify: z.array(z.string()).default([]),
    sources: z
      .array(
        z.object({
          label: nonEmpty,
          url: z.string().url(),
          kind: sourceKind,
        }),
      )
      .min(1),
    disclaimer: z.string().optional(),
  }),
});

export type ParsedGuide = z.infer<typeof guideSchema>;

/** Validate an unknown value and return a typed guide, or a readable error list. */
export function parseGuide(
  value: unknown,
): { ok: true; guide: OAuthGuide } | { ok: false; issues: string[] } {
  const result = guideSchema.safeParse(value);
  if (result.success) {
    return { ok: true, guide: result.data as OAuthGuide };
  }
  return {
    ok: false,
    issues: result.error.issues.map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`),
  };
}
