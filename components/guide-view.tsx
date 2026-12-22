"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock,
  ExternalLink,
  KeyRound,
  ListChecks,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  User,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/badge";
import { CopyButton } from "@/components/copy-button";
import { SetupChecklist } from "@/components/checklist";
import { ShareActions } from "@/components/share-actions";
import { AppTile } from "@/components/guide-card";
import {
  APPROVAL_META,
  CONFIDENCE_META,
  DIFFICULTY_META,
  FREQUENCY_META,
  RECOMMENDATION_META,
  SENSITIVITY_META,
} from "@/lib/labels";
import { cn, formatDate } from "@/lib/utils";
import type { OAuthGuide } from "@/types/guide";

function SectionHeading({
  icon: Icon,
  title,
  sub,
}: {
  icon: LucideIcon;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900">{title}</h2>
        {sub ? <p className="mt-0.5 text-sm leading-relaxed text-zinc-600">{sub}</p> : null}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  tone = "zinc",
  icon: Icon,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "zinc" | "emerald" | "amber" | "rose" | "indigo" | "sky" | "violet";
  icon: LucideIcon;
  className?: string;
}) {
  const valueTone: Record<string, string> = {
    zinc: "text-zinc-900",
    emerald: "text-emerald-700",
    amber: "text-amber-700",
    rose: "text-rose-700",
    indigo: "text-indigo-700",
    sky: "text-sky-700",
    violet: "text-violet-700",
  };
  return (
    <div className={cn("bg-white p-4", className)}>
      <p className="label-caps flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </p>
      <p className={cn("mt-2 text-[15px] font-semibold leading-snug tracking-tight", valueTone[tone])}>{value}</p>
      {hint ? <p className="mt-1 text-xs leading-snug text-zinc-500">{hint}</p> : null}
    </div>
  );
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function GuideView({ guide }: { guide: OAuthGuide }) {
  const difficulty = DIFFICULTY_META[guide.difficulty];
  const approval = APPROVAL_META[guide.approvalSpeed];
  const confidence = CONFIDENCE_META[guide.confidence];
  const recommendation = RECOMMENDATION_META[guide.decision.recommendation];
  const isLive = guide.generatedBy === "live-agent";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-10 pt-8 sm:px-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-zinc-500" aria-label="Breadcrumb">
        <Link href="/" className="focus-ring inline-flex items-center gap-1 rounded hover:text-zinc-900">
          <ArrowLeft className="h-3.5 w-3.5" />
          Library
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-zinc-300" />
        <span className="truncate text-zinc-700">{guide.appName}</span>
      </nav>

      {/* Title block */}
      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <AppTile name={guide.appName} size="lg" />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-[34px]">{guide.appName}</h1>
            <p className="mt-1 text-sm text-zinc-500">
              {guide.category} ·{" "}
              <a
                href={guide.website}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-2 hover:text-zinc-800 hover:underline"
              >
                {hostnameOf(guide.website)}
              </a>
            </p>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-zinc-600">{guide.tagline}</p>
          </div>
        </div>
        <ShareActions guide={guide} className="lg:shrink-0" />
      </div>

      {/* Badges */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        <Badge tone={difficulty.tone} dot>
          {difficulty.label} difficulty
        </Badge>
        <Badge tone={confidence.tone} title={confidence.hint}>
          {confidence.label} confidence
        </Badge>
        <Badge tone={approval.tone}>{approval.label} approval</Badge>
        <Badge tone={isLive ? "indigo" : "zinc"}>
          {isLive ? <Sparkles className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
          {isLive ? "Live agent generated" : "Hand-researched guide"}
        </Badge>
      </div>

      {isLive ? (
        <div className="mt-5 flex gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <div>
            <p className="text-sm font-semibold text-indigo-950">
              Live Agent Generated — Docs-Based (Verify before production)
            </p>
            <p className="mt-1 text-sm leading-relaxed text-indigo-900/80">
              This guide was written by an LLM from its knowledge of public documentation. It was not exercised
              against {guide.appName}&apos;s developer portal, so console paths, scope names, and timelines may be
              out of date or wrong. Check the sources below before you ship.
            </p>
          </div>
        </div>
      ) : !isLive && guide.confidence !== "verified" ? (
        <div className="mt-5 flex gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
          <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
          <div>
            <p className="text-sm font-semibold text-sky-950">
              Docs-Based — Verify before production
            </p>
            <p className="mt-1 text-sm leading-relaxed text-sky-900/80">
              This guide was assembled from official documentation and was not manually tested in{" "}
              {guide.appName}&apos;s live developer portal. Console labels, scope behaviour, and timelines should be
              confirmed against the portal before you ship.
            </p>
          </div>
        </div>
      ) : null}

      {/* Header summary card */}
      <section className="card mt-6 overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-zinc-200 sm:grid-cols-3 lg:grid-cols-5">
          <Stat label="Difficulty" value={difficulty.label} icon={ShieldAlert} tone={difficulty.tone === "zinc" ? "zinc" : difficulty.tone} />
          <Stat label="Est. setup time" value={guide.setupTime} icon={Clock} />
          <Stat label="Approval wait" value={guide.approvalTime} icon={ShieldCheck} tone={approval.tone === "zinc" ? "zinc" : approval.tone} />
          <Stat
            label="Managed OAuth"
            value={guide.managedOAuth.available ? "Yes" : "No"}
            hint={guide.managedOAuth.provider}
            icon={KeyRound}
            tone={guide.managedOAuth.available ? "emerald" : "rose"}
          />
          <Stat
            label="Overall confidence"
            value={confidence.label}
            hint={confidence.hint}
            icon={CheckCircle2}
            tone={confidence.tone === "zinc" ? "zinc" : confidence.tone}
            className="max-lg:last:col-span-2 sm:max-lg:last:col-span-2 lg:last:col-span-1"
          />
        </div>
        <div className="border-t border-zinc-100 p-5 sm:p-6">
          <p className="label-caps">The short version</p>
          <p className="mt-2 text-[15px] leading-relaxed text-zinc-700">{guide.summary}</p>
        </div>
      </section>

      {/* Quick decision callout */}
      <section className="mt-10">
        <SectionHeading
          icon={CircleHelp}
          title="Should you use Managed OAuth or bring your own Custom OAuth App?"
        />
        <div className="card p-5 sm:p-6">
          <Badge tone={recommendation.tone}>{recommendation.label}</Badge>
          <p className="mt-3 text-lg font-medium leading-snug tracking-tight text-zinc-900">{guide.decision.headline}</p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <CheckCircle2 className="h-3 w-3" />
                </span>
                Use managed OAuth when…
              </p>
              <ul className="mt-3 space-y-2">
                {guide.decision.managedWhen.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-relaxed text-emerald-950/80">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-indigo-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                  <KeyRound className="h-3 w-3" />
                </span>
                Register your own app when…
              </p>
              <ul className="mt-3 space-y-2">
                {guide.decision.customWhen.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-relaxed text-indigo-950/80">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-indigo-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 space-y-2 rounded-xl border border-zinc-100 bg-zinc-50 p-4 text-sm leading-relaxed">
            <p className="text-zinc-700">
              <span className="font-semibold text-zinc-900">Managed OAuth reality check: </span>
              {guide.managedOAuth.notes}
            </p>
            {guide.managedOAuth.limits ? (
              <p className="text-zinc-700">
                <span className="font-semibold text-zinc-900">Rate limits &amp; constraints: </span>
                {guide.managedOAuth.limits}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Copyable config strip */}
      <section className="mt-10">
        <SectionHeading
          icon={KeyRound}
          title="Configuration at a glance"
          sub="The values you will paste into the provider console or your auth config."
        />
        <div className="card divide-y divide-zinc-100 overflow-hidden">
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="label-caps">Default redirect URI</p>
              <code className="mt-1.5 block truncate font-mono text-[13px] text-zinc-800" title={guide.config.redirectUri}>
                {guide.config.redirectUri}
              </code>
            </div>
            <CopyButton text={guide.config.redirectUri} label="Copy URI" className="shrink-0 self-start sm:self-auto" />
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <div className="min-w-0">
              <p className="label-caps">Developer portal</p>
              <a
                href={guide.config.portalUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-start gap-1.5 text-sm font-medium text-indigo-700 underline-offset-2 hover:underline"
              >
                <span className="break-words">{guide.config.portalUrl.replace(/^https?:\/\//, "")}</span>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              </a>
              <p className="mt-1 text-xs text-zinc-500">{guide.config.portalLabel}</p>
            </div>
            <div className="min-w-0">
              <p className="label-caps">Official docs &amp; credentials</p>
              <a
                href={guide.config.docsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-start gap-1.5 text-sm font-medium text-indigo-700 underline-offset-2 hover:underline"
              >
                <span className="break-words">{guide.config.docsUrl.replace(/^https?:\/\//, "")}</span>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              </a>
              <p className="mt-1 text-xs text-zinc-500">You will receive: {guide.config.credentials.join(", ")}</p>
            </div>
          </div>

          <div className="p-5">
            <p className="label-caps">Key scopes</p>
            <div className="mt-3 overflow-hidden rounded-lg border border-zinc-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 text-xs text-zinc-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">Scope</th>
                    <th className="hidden px-3 py-2 font-medium sm:table-cell">Why an agent needs it</th>
                    <th className="px-3 py-2 text-right font-medium">Sensitivity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {guide.config.scopes.map((scope) => {
                    const sensitivity = SENSITIVITY_META[scope.sensitivity];
                    return (
                      <tr key={scope.scope} className="align-top">
                        <td className="px-3 py-2.5">
                          <code className="break-all font-mono text-[12.5px] text-zinc-900">{scope.scope}</code>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-500 sm:hidden">{scope.why}</p>
                        </td>
                        <td className="hidden px-3 py-2.5 text-zinc-600 sm:table-cell">{scope.why}</td>
                        <td className="px-3 py-2.5 text-right">
                          <Badge tone={sensitivity.tone}>{sensitivity.label}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              Using your own backend instead of Composio? Replace the redirect URI with your own callback URL — the
              console will reject any mismatch.
            </p>
          </div>
        </div>
      </section>

      {/* Step-by-step checklist */}
      <section className="mt-10">
        <SectionHeading
          icon={ListChecks}
          title="Step-by-step setup checklist"
          sub="Tick steps off as you go — progress is saved in this browser. Each step names who can do it."
        />
        <SetupChecklist slug={guide.slug} steps={guide.steps} />
      </section>

      {/* Agent vs human */}
      <section className="mt-10">
        <SectionHeading
          icon={Bot}
          title="Agent vs. human split"
          sub="What an AI agent can prepare or automate today, and where a person has to take the keyboard."
        />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-zinc-100 bg-indigo-50/70 px-5 py-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Bot className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-semibold tracking-tight text-indigo-950">An AI agent can automate</h3>
              <Badge tone="indigo" className="ml-auto">
                {guide.agentHuman.agentCan.length}
              </Badge>
            </div>
            <ul className="divide-y divide-zinc-100">
              {guide.agentHuman.agentCan.map((item) => (
                <li key={item.task} className="px-5 py-3.5">
                  <p className="flex items-start gap-2 text-sm font-medium text-zinc-900">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                    {item.task}
                  </p>
                  <p className="mt-1 pl-[22px] text-sm leading-relaxed text-zinc-600">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-zinc-100 bg-amber-50/70 px-5 py-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white">
                <User className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-semibold tracking-tight text-amber-950">A human must take over</h3>
              <Badge tone="amber" className="ml-auto">
                {guide.agentHuman.humanMust.length}
              </Badge>
            </div>
            <ul className="divide-y divide-zinc-100">
              {guide.agentHuman.humanMust.map((item) => (
                <li key={item.task} className="px-5 py-3.5">
                  <p className="flex items-start gap-2 text-sm font-medium text-zinc-900">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    {item.task}
                  </p>
                  <p className="mt-1 pl-[22px] text-sm leading-relaxed text-zinc-600">{item.detail}</p>
                  <p className="mt-1 pl-[22px] text-xs leading-relaxed text-zinc-500">
                    <span className="font-medium text-zinc-600">Why a human: </span>
                    {item.why}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Blockers */}
      <section className="mt-10">
        <SectionHeading
          icon={TriangleAlert}
          title="Blockers & troubleshooting"
          sub="The failure modes developers actually hit, with the exact fix."
        />
        <div className="space-y-3">
          {guide.blockers.map((blocker) => {
            const frequency = FREQUENCY_META[blocker.frequency];
            return (
              <div key={blocker.symptom} className="card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <code className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono text-[12.5px] text-rose-700">
                    {blocker.symptom}
                  </code>
                  <Badge tone={frequency.tone}>{frequency.label}</Badge>
                </div>
                <dl className="mt-3.5 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[64px_1fr]">
                  <dt className="label-caps pt-0.5">Cause</dt>
                  <dd className="leading-relaxed text-zinc-600">{blocker.cause}</dd>
                  <dt className="label-caps pt-0.5">Fix</dt>
                  <dd className="leading-relaxed text-zinc-900">{blocker.fix}</dd>
                </dl>
              </div>
            );
          })}
        </div>
      </section>

      {/* Evidence footer */}
      <section className="mt-10">
        <SectionHeading
          icon={ShieldCheck}
          title="Evidence & honesty"
          sub="What was actually tested in a live portal, what remains unverified, and where the claims come from."
        />
        <div className="card overflow-hidden">
          <div className="flex flex-col gap-2 border-b border-zinc-100 bg-zinc-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-zinc-600">
                Last updated: <span className="font-medium text-zinc-900">{formatDate(guide.lastUpdated)}</span>
              </span>
              <Badge tone={confidence.tone} title={confidence.hint}>
                {confidence.label}
              </Badge>
            </div>
            <span className="text-xs text-zinc-500">
              {isLive ? "Model-generated · not tested" : "Researched from docs · not portal-tested"}
            </span>
          </div>

          <div className="grid gap-px bg-zinc-100 md:grid-cols-2">
            <div className="bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Tested in a live portal
              </p>
              {guide.evidence.tested.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {guide.evidence.tested.map((item) => (
                    <li key={item} className="flex gap-2 text-sm leading-relaxed text-zinc-700">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-zinc-500">
                  Nothing. This guide was not exercised against the provider&apos;s live portal — every claim in it
                  is docs-based and unconfirmed.
                </p>
              )}
            </div>

            <div className="bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                <CircleHelp className="h-4 w-4" />
                Could not verify
              </p>
              <ul className="mt-3 space-y-2">
                {guide.evidence.couldNotVerify.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-relaxed text-zinc-700">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-zinc-100 p-5">
            <p className="label-caps">Sources</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {guide.evidence.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start gap-2 rounded-lg border border-zinc-100 bg-zinc-50/60 px-3 py-2.5 transition-colors hover:border-zinc-200 hover:bg-white"
                  >
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400 group-hover:text-zinc-700" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-zinc-800 group-hover:text-zinc-950">
                        {source.label}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-zinc-500">{source.url}</span>
                    </span>
                    <Badge
                      tone={source.kind === "official-docs" ? "sky" : source.kind === "portal" ? "zinc" : "violet"}
                      className="ml-auto hidden shrink-0 sm:inline-flex"
                    >
                      {source.kind === "official-docs" ? "Docs" : source.kind === "portal" ? "Portal" : "Community"}
                    </Badge>
                  </a>
                </li>
              ))}
            </ul>
            {guide.evidence.disclaimer ? (
              <p className="mt-4 rounded-lg border border-zinc-100 bg-zinc-50 px-3.5 py-3 text-sm leading-relaxed text-zinc-600">
                {guide.evidence.disclaimer}
              </p>
            ) : null}
            {isLive ? (
              <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm leading-relaxed text-amber-900">
                Model-cited sources are unverified. The agent did not fetch these pages during generation; check that
                each URL resolves and still supports the claim before relying on it.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Bottom actions */}
      <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-sm font-semibold tracking-tight text-zinc-900">Use this guide</p>
          <p className="mt-0.5 text-sm text-zinc-600">
            Share the link, or export a Markdown copy for your repo or internal runbook.
          </p>
        </div>
        <ShareActions guide={guide} />
      </div>

      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="btn-ghost !px-2.5">
          <ArrowLeft className="h-4 w-4" />
          Back to the library
        </Link>
        <Link href="/generate" className="btn-secondary">
          <Sparkles className="h-4 w-4" />
          Generate a guide for another app
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
