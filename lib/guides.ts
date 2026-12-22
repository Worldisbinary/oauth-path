import github from "@/data/guides/github.json";
import notion from "@/data/guides/notion.json";
import slack from "@/data/guides/slack.json";
import gmail from "@/data/guides/gmail.json";
import salesforce from "@/data/guides/salesforce.json";
import stripeCached from "@/data/cached/stripe.json";
import { parseGuide } from "@/lib/schema";
import type { GuideSummary, OAuthGuide } from "@/types/guide";

function load(value: unknown, label: string): OAuthGuide {
  const result = parseGuide(value);
  if (!result.ok) {
    throw new Error(`Invalid guide "${label}": ${result.issues.join("; ")}`);
  }
  return result.guide;
}

/**
 * The library. Order is deliberate: easiest first, so a developer scrolling the
 * grid sees the low-effort paths before the multi-week ones.
 */
export const guides: OAuthGuide[] = [
  load(github, "github"),
  load(notion, "notion"),
  load(slack, "slack"),
  load(gmail, "gmail"),
  load(salesforce, "salesforce"),
];

export const cachedGuide: OAuthGuide = load(stripeCached, "stripe");

export function getGuide(slug: string): OAuthGuide | undefined {
  return guides.find((guide) => guide.slug === slug);
}

export function toSummary(guide: OAuthGuide): GuideSummary {
  return {
    slug: guide.slug,
    appName: guide.appName,
    category: guide.category,
    tagline: guide.tagline,
    difficulty: guide.difficulty,
    setupTime: guide.setupTime,
    approvalTime: guide.approvalTime,
    approvalSpeed: guide.approvalSpeed,
    confidence: guide.confidence,
    managedOAuth: guide.managedOAuth.available,
    tags: guide.tags,
  };
}

export const guideSummaries: GuideSummary[] = guides.map(toSummary);

export const libraryStats = {
  total: guides.length,
  verified: guides.filter((guide) => guide.confidence === "verified").length,
  docsBased: guides.filter((guide) => guide.confidence === "docs-based").length,
  instant: guides.filter((guide) => guide.approvalSpeed === "instant").length,
};
