import type { OAuthGuide } from "@/types/guide";
import { formatDate } from "@/lib/utils";

const DIFFICULTY_LABEL: Record<OAuthGuide["difficulty"], string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const CONFIDENCE_LABEL: Record<OAuthGuide["confidence"], string> = {
  verified: "Verified",
  "docs-based": "Docs-Based",
  uncertain: "Uncertain",
};

/** Render a guide as a self-contained Markdown document for export or sharing. */
export function guideToMarkdown(guide: OAuthGuide): string {
  const lines: string[] = [];
  const push = (...items: string[]) => lines.push(...items);

  push(`# ${guide.appName} — OAuth App Setup Guide`, "");
  push(`> ${guide.tagline}`, "");
  push(`- **Difficulty:** ${DIFFICULTY_LABEL[guide.difficulty]}`);
  push(`- **Estimated setup time:** ${guide.setupTime}`);
  push(`- **Approval wait:** ${guide.approvalTime}`);
  push(`- **Managed OAuth available:** ${guide.managedOAuth.available ? "Yes" : "No"} (${guide.managedOAuth.provider})`);
  push(`- **Confidence:** ${CONFIDENCE_LABEL[guide.confidence]}`);
  push(`- **Guide source:** ${guide.generatedBy === "live-agent" ? "Live Agent Generated" : "Hand-researched library"}`);
  push(`- **Last updated:** ${formatDate(guide.lastUpdated)}`);
  push("");

  if (guide.generatedBy === "live-agent") {
    push(
      "> **Live Agent Generated — Docs-Based (Verify before production).** This guide was produced by an LLM from public documentation. It was not exercised against the provider's portal.",
      "",
    );
  } else if (guide.confidence !== "verified") {
    push(
      "> **Docs-Based — Verify before production.** This guide was assembled from official documentation and was not manually tested in the live provider portal.",
      "",
    );
  }

  push("## Summary", "", guide.summary, "");

  push("## Should you use Managed OAuth or bring your own Custom OAuth App?", "");
  push(`**Recommendation:** ${guide.decision.recommendation}`, "");
  push(guide.decision.headline, "");
  push("**Use managed OAuth when:**", "");
  guide.decision.managedWhen.forEach((item) => push(`- ${item}`));
  push("", "**Register your own OAuth app when:**", "");
  guide.decision.customWhen.forEach((item) => push(`- ${item}`));
  push("");
  push(`**Managed OAuth notes:** ${guide.managedOAuth.notes}`, "");
  if (guide.managedOAuth.limits) {
    push(`**Rate limits & constraints:** ${guide.managedOAuth.limits}`, "");
  }

  push("## Configuration", "");
  push("| Field | Value |", "| --- | --- |");
  push(`| Default redirect URI | \`${guide.config.redirectUri}\` |`);
  push(`| Developer portal | ${guide.config.portalLabel} — ${guide.config.portalUrl} |`);
  push(`| Official docs | ${guide.config.docsUrl} |`);
  push(`| Credentials issued | ${guide.config.credentials.join(", ")} |`);
  push("", "### Key scopes", "");
  push("| Scope | Why it is needed | Sensitivity |", "| --- | --- | --- |");
  guide.config.scopes.forEach((scope) => {
    push(`| \`${scope.scope}\` | ${scope.why} | ${scope.sensitivity} |`);
  });
  push("");

  push("## Step-by-step setup checklist", "");
  guide.steps.forEach((step, index) => {
    push(`### ${index + 1}. ${step.title}`, "");
    push(`${step.detail}`, "");
    push(`- **Owner:** ${step.actor}${step.minutes ? ` · ~${step.minutes} min` : ""}`);
    push(`- **Expected outcome:** ${step.outcome}`);
    if (step.gotcha) push(`- **Gotcha:** ${step.gotcha}`);
    push("");
  });

  push("## Agent vs. human split", "");
  push("| An AI agent can automate | A human must take over |", "| --- | --- |");
  const rowCount = Math.max(guide.agentHuman.agentCan.length, guide.agentHuman.humanMust.length);
  for (let i = 0; i < rowCount; i += 1) {
    const agent = guide.agentHuman.agentCan[i];
    const human = guide.agentHuman.humanMust[i];
    const agentCell = agent ? `**${agent.task}** — ${agent.detail}` : "";
    const humanCell = human ? `**${human.task}** — ${human.detail} *Why:* ${human.why}` : "";
    push(`| ${agentCell} | ${humanCell} |`);
  }
  push("");

  push("## Blockers & troubleshooting", "");
  guide.blockers.forEach((blocker) => {
    push(`### \`${blocker.symptom}\``, "");
    push(`- **Cause:** ${blocker.cause}`);
    push(`- **Fix:** ${blocker.fix}`);
    push(`- **How often:** ${blocker.frequency}`);
    push("");
  });

  push("## Evidence & honesty", "");
  push("**Tested in a live portal:**", "");
  if (guide.evidence.tested.length === 0) {
    push("- Nothing — this guide was not exercised against the provider portal.");
  } else {
    guide.evidence.tested.forEach((item) => push(`- ${item}`));
  }
  push("", "**Could not verify:**", "");
  guide.evidence.couldNotVerify.forEach((item) => push(`- ${item}`));
  push("", "**Sources:**", "");
  guide.evidence.sources.forEach((source) => push(`- [${source.label}](${source.url}) — ${source.kind}`));
  if (guide.evidence.disclaimer) {
    push("", `_${guide.evidence.disclaimer}_`);
  }
  push("");
  push("---", "");
  push(`Generated with OAuth Path · Last updated ${formatDate(guide.lastUpdated)}`, "");

  return lines.join("\n");
}

export function markdownFilename(guide: OAuthGuide): string {
  return `oauth-path-${guide.slug}.md`;
}
