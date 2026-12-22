import LZString from "lz-string";
import type { OAuthGuide } from "@/types/guide";

const GUIDE_KEY = "oauth-path:guide:";
const PROGRESS_KEY = "oauth-path:progress:";

/** Compress a guide into a URL-safe payload. Keeps share links short enough to paste. */
export function encodeGuide(guide: OAuthGuide): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(guide));
}

function isGuideShaped(value: unknown): value is OAuthGuide {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.appName === "string" &&
    typeof candidate.slug === "string" &&
    Array.isArray(candidate.steps) &&
    Array.isArray(candidate.blockers) &&
    typeof candidate.config === "object" &&
    candidate.config !== null &&
    typeof candidate.decision === "object" &&
    candidate.decision !== null &&
    typeof candidate.evidence === "object" &&
    candidate.evidence !== null
  );
}

export function decodeGuide(payload: string): OAuthGuide | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(payload);
    if (!json) return null;
    const parsed: unknown = JSON.parse(json);
    return isGuideShaped(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Absolute share URL. Static guides use their canonical path; live guides carry the payload in the hash. */
export function buildShareUrl(guide: OAuthGuide, origin: string): string {
  const base = `${origin}/guides/${guide.slug}`;
  if (guide.generatedBy !== "live-agent") return base;
  return `${base}#g=${encodeGuide(guide)}`;
}

export function saveLocalGuide(guide: OAuthGuide): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${GUIDE_KEY}${guide.slug}`, JSON.stringify(guide));
  } catch {
    // Storage can be full or disabled; the share link still works.
  }
}

export function loadLocalGuide(slug: string): OAuthGuide | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${GUIDE_KEY}${slug}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isGuideShaped(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function readSharePayload(): OAuthGuide | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  const match = hash.match(/[#&]g=([^&]+)/);
  if (!match) return null;
  return decodeGuide(decodeURIComponent(match[1]));
}

export function loadProgress(slug: string): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(`${PROGRESS_KEY}${slug}`);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveProgress(slug: string, value: Record<string, boolean>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${PROGRESS_KEY}${slug}`, JSON.stringify(value));
  } catch {
    // Progress tracking is a convenience, not a requirement.
  }
}
