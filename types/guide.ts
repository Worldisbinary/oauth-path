/**
 * OAuth Path — canonical guide schema.
 *
 * Every guide (hand-researched or live-agent generated) renders through this exact
 * shape. `lib/schema.ts` mirrors it in Zod so untrusted LLM output can never
 * reach the UI without passing validation.
 */

export type Difficulty = "easy" | "medium" | "hard";

/** Whether a developer can ship today, or must wait in a review queue. */
export type ApprovalSpeed = "instant" | "review-required";

/**
 * How much of this guide is actually confirmed.
 * - verified    : a human walked the real portal and confirmed the claims
 * - docs-based  : assembled from official documentation, not exercised end-to-end
 * - uncertain   : meaningful gaps; treat as a starting point only
 */
export type Confidence = "verified" | "docs-based" | "uncertain";

/** Who performs a setup step. Used to render the agent/human split. */
export type Actor = "agent" | "human" | "either";

export type ScopeSensitivity = "low" | "medium" | "high";

export type SourceKind = "official-docs" | "portal" | "community";

export interface GuideScope {
  /** The literal scope string, e.g. `repo` or `https://www.googleapis.com/auth/gmail.readonly`. */
  scope: string;
  /** Why an agent needs it, in plain language. */
  why: string;
  sensitivity: ScopeSensitivity;
}

export interface GuideStep {
  title: string;
  detail: string;
  /** What the developer should see when the step worked. */
  outcome: string;
  /** The failure mode people actually hit here. */
  gotcha?: string;
  actor: Actor;
  minutes?: number;
}

export interface GuideBlocker {
  /** What the developer sees, verbatim where possible (e.g. `redirect_uri_mismatch`). */
  symptom: string;
  cause: string;
  fix: string;
  frequency: "common" | "occasional" | "rare";
}

export interface AgentHumanSplit {
  /** Work an agent can do unattended, today. */
  agentCan: { task: string; detail: string }[];
  /** Work that requires a human in the loop, and why it cannot be delegated. */
  humanMust: { task: string; detail: string; why: string }[];
}

export interface GuideEvidence {
  /** Claims a human actually exercised in a live provider portal. */
  tested: string[];
  /** Claims that could not be confirmed, stated plainly. */
  couldNotVerify: string[];
  sources: { label: string; url: string; kind: SourceKind }[];
  disclaimer?: string;
}

export interface ManagedOAuthInfo {
  available: boolean;
  /** Where the managed option comes from, e.g. "Composio managed app". */
  provider: string;
  notes: string;
  /** Rate limit / shared-credential nuance developers must know before choosing. */
  limits?: string;
}

export interface GuideDecision {
  recommendation: "managed" | "custom" | "either";
  headline: string;
  /** Conditions under which the managed app is the right call. */
  managedWhen: string[];
  /** Conditions under which the developer must register their own app. */
  customWhen: string[];
}

export interface GuideConfig {
  /** Default redirect URI to paste into the provider console. */
  redirectUri: string;
  portalUrl: string;
  portalLabel: string;
  docsUrl: string;
  scopes: GuideScope[];
  /** Credential fields the provider hands back, e.g. ["Client ID", "Client Secret"]. */
  credentials: string[];
}

export interface OAuthGuide {
  slug: string;
  appName: string;
  website: string;
  category: string;
  /** One line describing what an agent does with this app. */
  tagline: string;

  difficulty: Difficulty;
  setupTime: string;
  /** Numeric range in minutes, used for sorting and filtering. */
  setupMinutes: [number, number];
  approvalTime: string;
  approvalSpeed: ApprovalSpeed;

  confidence: Confidence;
  generatedBy: "hand-researched" | "live-agent";
  /** ISO date (YYYY-MM-DD) of the last review or update. */
  lastUpdated: string;

  summary: string;
  tags: string[];

  managedOAuth: ManagedOAuthInfo;
  decision: GuideDecision;
  config: GuideConfig;
  steps: GuideStep[];
  agentHuman: AgentHumanSplit;
  blockers: GuideBlocker[];
  evidence: GuideEvidence;
}

/** Lightweight projection used by the library grid. */
export interface GuideSummary {
  slug: string;
  appName: string;
  category: string;
  tagline: string;
  difficulty: Difficulty;
  setupTime: string;
  approvalTime: string;
  approvalSpeed: ApprovalSpeed;
  confidence: Confidence;
  managedOAuth: boolean;
  tags: string[];
}

/** Response contract for POST /api/generate. */
export type GenerateResponse =
  | { ok: true; guide: OAuthGuide; cached?: boolean }
  | { ok: false; error: string; code: GenerateErrorCode };

export type GenerateErrorCode =
  | "missing_api_key"
  | "invalid_input"
  | "upstream_auth"
  | "upstream_rate_limit"
  | "upstream_error"
  | "invalid_json"
  | "unknown";
