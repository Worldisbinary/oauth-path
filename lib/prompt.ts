import type { OAuthGuide } from "@/types/guide";

export const DEFAULT_REDIRECT_URI = "https://backend.composio.dev/api/v1/auth-apps/add";

/**
 * The exact JSON contract the model must satisfy. Kept in one place so the
 * prompt and the Zod schema cannot drift apart.
 */
const JSON_CONTRACT = `{
  "slug": "kebab-case-app-slug",
  "appName": "Display name",
  "website": "https://official-site.com",
  "category": "Short category, e.g. CRM / Messaging / Payments",
  "tagline": "One sentence: what an AI agent does with this app",
  "difficulty": "easy" | "medium" | "hard",
  "setupTime": "Human-readable range, e.g. '~30 minutes' or '1-2 hours'",
  "setupMinutes": [number, number],
  "approvalTime": "Human-readable, e.g. 'Instant — no review' or '2-6 weeks for review'",
  "approvalSpeed": "instant" | "review-required",
  "confidence": "docs-based",
  "generatedBy": "live-agent",
  "lastVerified": "YYYY-MM-DD",
  "summary": "2-4 sentences: what setup actually involves and where it bites",
  "tags": ["3-6 short lowercase tags"],
  "managedOAuth": {
    "available": boolean,
    "provider": "e.g. 'Composio managed app'",
    "notes": "1-2 sentences on what managed OAuth removes from the developer's plate",
    "limits": "Optional: rate limits or shared-credential nuance"
  },
  "decision": {
    "recommendation": "managed" | "custom" | "either",
    "headline": "One sentence recommendation",
    "managedWhen": ["2-4 conditions"],
    "customWhen": ["2-4 conditions"]
  },
  "config": {
    "redirectUri": "${DEFAULT_REDIRECT_URI}",
    "portalUrl": "Direct URL to the page where the developer creates the OAuth app",
    "portalLabel": "Navigation path, e.g. 'Settings -> Developer -> OAuth Apps'",
    "docsUrl": "Official OAuth documentation URL",
    "scopes": [
      { "scope": "literal scope string", "why": "why an agent needs it", "sensitivity": "low" | "medium" | "high" }
    ],
    "credentials": ["Client ID", "Client Secret"]
  },
  "steps": [
    {
      "title": "Short imperative title",
      "detail": "What to do, with the exact console path and values",
      "outcome": "What the developer sees when it worked",
      "gotcha": "The specific failure people hit here (omit only if truly none)",
      "actor": "agent" | "human" | "either",
      "minutes": number
    }
  ],
  "agentHuman": {
    "agentCan": [{ "task": "Short label", "detail": "What the agent does unattended" }],
    "humanMust": [{ "task": "Short label", "detail": "What the person does", "why": "Why it cannot be delegated" }]
  },
  "blockers": [
    { "symptom": "Exact error string or visible symptom", "cause": "Root cause", "fix": "Exact remediation", "frequency": "common" | "occasional" | "rare" }
  ],
  "evidence": {
    "tested": [],
    "couldNotVerify": ["Everything in this guide is model-generated and unverified", "..."],
    "sources": [{ "label": "Doc page title", "url": "https://...", "kind": "official-docs" | "portal" | "community" }],
    "disclaimer": "One sentence on the limits of this guide"
  }
}`;

export function buildSystemPrompt(): string {
  return [
    "You are an integrations engineer who has personally registered OAuth apps with dozens of providers.",
    "You write setup guides that a developer can follow without asking follow-up questions.",
    "",
    "Rules you must follow:",
    "1. Return ONLY a single JSON object. No markdown fences, no commentary, no trailing commas.",
    "2. Match the provided JSON contract exactly. Every field is required unless marked optional.",
    "3. Be provider-specific. Name real console navigation paths, real error strings, real scope identifiers.",
    "   A generic guide that could describe any provider is a failure.",
    "4. Never invent a URL you are not confident exists. If unsure of the exact portal path, describe it precisely in words.",
    "5. Be honest about uncertainty. You are not browsing the web right now: you are working from your knowledge of public documentation.",
    "   Put anything you cannot stand behind into evidence.couldNotVerify, and use hedged language ('typically', 'reported') in those fields.",
    "6. Always set confidence to \"docs-based\" and generatedBy to \"live-agent\". You have not verified anything against a live portal.",
    "7. Leave evidence.tested as an empty array. Nothing here was tested.",
    "8. The agent/human split must be real. Anything requiring a signed-in browser session, MFA, CAPTCHA, a click on 'Create',",
    "   domain verification, a legal acceptance, or a payment must be assigned to a human.",
    "9. Prefer 5-7 steps and 4-6 blockers. Quality over volume.",
    "10. approvalSpeed is 'instant' only when a developer can ship the same day with no queue.",
  ].join("\n");
}

export function buildUserPrompt(appInput: string, today: string): string {
  return [
    `Build an OAuth app setup guide for: "${appInput}"`,
    `Today's date is ${today}. Use it for lastVerified.`,
    "",
    "Audience: a developer building an AI agent that needs to connect this app on behalf of their users.",
    "They need to know: can they use a managed OAuth app, or must they register their own?",
    "How long will setup take? Is there a review or approval wait? What will block them?",
    "Which steps can an agent do, and which require a human?",
    "",
    "Fill in this JSON contract exactly:",
    JSON_CONTRACT,
  ].join("\n");
}

export function buildRepairPrompt(previous: string, issues: string[]): string {
  return [
    "Your previous response failed validation against the required JSON contract.",
    "",
    "Validation errors:",
    ...issues.map((issue) => `- ${issue}`),
    "",
    "Return the corrected complete JSON object. No markdown fences, no explanation.",
    "",
    "Previous response:",
    previous.slice(0, 12000),
  ].join("\n");
}

/**
 * Fields the server owns. Fix them *before* validation so a missing slug or an
 * empty redirect URI from the model becomes a repair-free normalisation rather
 * than a failed generation. These are the same guarantees `normaliseGeneratedGuide`
 * enforces after parsing.
 */
export function preprocessModelOutput(raw: unknown, today: string): unknown {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return raw;

  const obj = raw as Record<string, unknown>;
  const rawConfig = obj.config;
  const config =
    typeof rawConfig === "object" && rawConfig !== null && !Array.isArray(rawConfig)
      ? { ...(rawConfig as Record<string, unknown>) }
      : rawConfig;

  if (typeof config === "object" && config !== null) {
    const redirect = (config as Record<string, unknown>).redirectUri;
    if (typeof redirect !== "string" || redirect.trim() === "") {
      (config as Record<string, unknown>).redirectUri = DEFAULT_REDIRECT_URI;
    }
  }

  const slug = typeof obj.slug === "string" && obj.slug.trim() !== "" ? obj.slug : "live-generated";
  const lastVerified =
    typeof obj.lastVerified === "string" && /^\d{4}-\d{2}-\d{2}$/.test(obj.lastVerified) ? obj.lastVerified : today;

  return {
    ...obj,
    slug,
    lastVerified,
    confidence: "docs-based",
    generatedBy: "live-agent",
    config,
  };
}

/**
 * Server-side normalisation. The model does not get to decide how confident we
 * are, or whether a guide counts as verified. Those are product guarantees.
 */
export function normaliseGeneratedGuide(
  guide: OAuthGuide,
  appInput: string,
  slug: string,
  today: string,
): OAuthGuide {
  return {
    ...guide,
    slug,
    appName: guide.appName.trim() || appInput.trim(),
    confidence: "docs-based",
    generatedBy: "live-agent",
    lastVerified: today,
    config: {
      ...guide.config,
      redirectUri: guide.config.redirectUri?.trim() || DEFAULT_REDIRECT_URI,
    },
    evidence: {
      ...guide.evidence,
      tested: [],
      couldNotVerify:
        guide.evidence.couldNotVerify.length > 0
          ? guide.evidence.couldNotVerify
          : ["Nothing in this guide was verified against the provider's live developer portal."],
      disclaimer:
        guide.evidence.disclaimer ??
        "Generated by an LLM from public documentation. Confirm every console path and scope before production.",
    },
  };
}
