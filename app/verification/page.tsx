import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CircleHelp, FileSearch, ShieldCheck, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/badge";

export const metadata: Metadata = {
  title: "Verification log",
  description:
    "What we checked against official documentation, what we corrected, and what we could not confirm.",
};

type FindingStatus = "corrected" | "confirmed" | "unverified";

const STATUS_META: Record<FindingStatus, { label: string; tone: "amber" | "emerald" | "sky" }> = {
  corrected: { label: "Corrected", tone: "amber" },
  confirmed: { label: "Confirmed", tone: "emerald" },
  unverified: { label: "Could not verify", tone: "sky" },
};

interface Finding {
  assumption: string;
  finding: string;
  status: FindingStatus;
  where: string;
}

const FINDINGS: Finding[] = [
  {
    assumption: "Google: Test Users mode is fine for a pilot — tokens just keep working.",
    finding:
      "External apps in Testing status cap at 100 test users, and refresh tokens expire after 7 days. A pilot that works all week goes dark on day eight.",
    status: "corrected",
    where: "Google OAuth docs · published consent-screen behaviour",
  },
  {
    assumption: "Any OAuth app lets you register several callback URLs for staging and production.",
    finding:
      "GitHub OAuth Apps accept exactly one Authorization callback URL. GitHub Apps allow up to 10. Teams that assume otherwise hit redirect_uri_mismatch the first time they add a staging URL.",
    status: "corrected",
    where: "GitHub OAuth Apps docs · GitHub Apps docs",
  },
  {
    assumption: "Slack requires App Directory review before other workspaces can install your app.",
    finding:
      "Directory listing and distribution are separate. Activating public distribution gives you a direct install link that works without ever entering the review queue, which takes weeks.",
    status: "corrected",
    where: "Slack distribution docs · Manage Distribution docs",
  },
  {
    assumption: "Notion scopes are requested per authorization, like Google or GitHub.",
    finding:
      "Notion's authorize URL has no scope parameter. Capabilities are configured once on the integration and apply to every install, so over-scoping cannot be narrowed per customer.",
    status: "corrected",
    where: "Notion authorization docs · integration capability docs",
  },
  {
    assumption: "Every Salesforce Connected App needs an enterprise security review before use.",
    finding:
      "No review is required for a Connected App used in your own org or a customer's org. Security review applies to AppExchange distribution. What does block teams is the customer admin approving the app and the user profile having API Enabled.",
    status: "corrected",
    where: "Salesforce Help · Connected Apps",
  },
  {
    assumption: "A new or edited Salesforce Connected App works the moment you click Save.",
    finding:
      "Salesforce does not publish a precise propagation SLA. Community reports range from a few minutes to several hours. We could not confirm an exact bound, so the guide tells developers to wait and retry before debugging.",
    status: "unverified",
    where: "Salesforce Help · community reports",
  },
  {
    assumption: "Slack App Directory review takes about a week.",
    finding:
      "Slack publishes no review SLA. Reported durations range from two to eight weeks, and one rejected listing restarts the clock. The guide deliberately states a range and says it is community-reported.",
    status: "unverified",
    where: "Slack distribution docs · community reports",
  },
  {
    assumption: "Google CASA Tier 2 costs a fixed amount.",
    finding:
      "Google does not set the price; authorized labs do. Published vendor pricing commonly falls between roughly 500 and 4,500 USD per year depending on scope, so the guide presents it as a planning range, not a quote.",
    status: "unverified",
    where: "Google restricted-scope docs · lab pricing pages",
  },
];

const METHODS = [
  {
    icon: FileSearch,
    title: "Drafted from official documentation",
    body: "Every guide starts from the provider's own docs and console help pages — not from blog posts or memory.",
  },
  {
    icon: ShieldCheck,
    title: "Not manually tested in a live portal",
    body: "No signed-in portal walkthrough was performed for this submission. All five guides are labelled Docs-Based, and their Tested lists are empty rather than padded with docs-derived claims.",
  },
  {
    icon: CircleHelp,
    title: "Labelled what we could not confirm",
    body: "Portal UI details, review durations, propagation delays, and prices are left as docs-based notes or ranges with their source, rather than rounded into confident-sounding facts.",
  },
];

export default function VerificationPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-10 pt-10 sm:px-6">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Verification log
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
          What we checked, what we got wrong, and what we could not confirm.
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-zinc-600">
          A guide is only useful if a developer can tell which parts are solid. This is the working log behind the
          confidence badges: documentation checks, corrections to the first draft, and the open questions we chose
          to leave visible. No live-portal walkthrough is claimed here.
        </p>
      </div>

      {/* Method */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900">How the guides were checked</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {METHODS.map((method) => (
            <div key={method.title} className="card p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700">
                <method.icon className="h-4 w-4" />
              </span>
              <h3 className="mt-3 text-sm font-semibold tracking-tight text-zinc-900">{method.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{method.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Findings table */}
      <section className="mt-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900">Real findings vs. the typical guess</h2>
            <p className="mt-1 text-sm text-zinc-600">
              The first column is what a confident LLM answer usually says. The second is what the provider
              documentation actually states; none of these were exercised in a signed-in portal for this pass.
            </p>
          </div>
          <div className="mt-3 flex items-center gap-3 text-xs text-zinc-500 sm:mt-0">
            <span className="inline-flex items-center gap-1.5">
              <TriangleAlert className="h-3.5 w-3.5 text-amber-500" /> Corrected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CircleHelp className="h-3.5 w-3.5 text-sky-500" /> Could not verify
            </span>
          </div>
        </div>

        {/* Desktop table */}
        <div className="card mt-4 hidden overflow-hidden md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500">
              <tr>
                <th className="w-[27%] px-4 py-3 font-medium">Common assumption</th>
                <th className="w-[45%] px-4 py-3 font-medium">What we found</th>
                <th className="w-[13%] px-4 py-3 font-medium">Status</th>
                <th className="w-[15%] px-4 py-3 font-medium">Checked against</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 align-top">
              {FINDINGS.map((finding) => {
                const status = STATUS_META[finding.status];
                return (
                  <tr key={finding.assumption}>
                    <td className="px-4 py-4 text-zinc-500">&ldquo;{finding.assumption}&rdquo;</td>
                    <td className="px-4 py-4 leading-relaxed text-zinc-800">{finding.finding}</td>
                    <td className="px-4 py-4">
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </td>
                    <td className="px-4 py-4 text-xs leading-relaxed text-zinc-500">{finding.where}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="mt-4 space-y-3 md:hidden">
          {FINDINGS.map((finding) => {
            const status = STATUS_META[finding.status];
            return (
              <div key={finding.assumption} className="card p-4">
                <Badge tone={status.tone}>{status.label}</Badge>
                <p className="mt-3 text-sm italic text-zinc-500">&ldquo;{finding.assumption}&rdquo;</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-800">{finding.finding}</p>
                <p className="mt-2 text-xs text-zinc-500">{finding.where}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* What this means */}
      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-zinc-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            What changed in the product because of this
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600">
            <li className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
              Every guide carries a confidence badge. All five pre-built guides are currently Docs-Based; none is
              labelled Verified until a person walks the portal.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
              Each guide has a &ldquo;Could not verify&rdquo; list. Unverifiable numbers stay ranges with their
              source instead of confident claims.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
              The live agent is locked to Docs-Based on the server. It cannot label its own output Verified, and
              its Tested list is always empty.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
              Blockers use the literal error strings developers see, because that is what makes a guide searchable
              at the moment something breaks.
            </li>
          </ul>
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-zinc-900">
            <TriangleAlert className="h-4 w-4 text-amber-500" />
            Limitations we are not hiding
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600">
            <li className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
              All five guides are docs-based. No live developer-portal walkthroughs were performed for this
              submission, so every guide has an empty Tested list and an explicit Could not verify list.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
              Approval timelines come from provider documentation and community reports, not from submissions we
              filed ourselves.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
              The live agent does not browse the web. It works from model knowledge of public docs, so very new
              providers or recent console changes may be wrong.
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
              Managed OAuth notes describe Composio&apos;s managed-app model in general terms. Specific app
              availability and limits can change.
            </li>
          </ul>
        </div>
      </section>

      <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-sm font-semibold tracking-tight text-zinc-900">See the labels on a real guide</p>
          <p className="mt-0.5 text-sm text-zinc-600">
            Gmail shows a Docs-Based guide with a long could-not-verify list. Salesforce gets the same honest
            docs-based treatment.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/guides/gmail" className="btn-secondary">
            Gmail guide
          </Link>
          <Link href="/guides/salesforce" className="btn-secondary">
            Salesforce guide
          </Link>
          <Link href="/generate" className="btn-primary">
            Live agent
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
