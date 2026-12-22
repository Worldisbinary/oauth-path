import Link from "next/link";
import { ArrowRight, Bot, FileCheck2, ShieldAlert, Sparkles } from "lucide-react";
import { AgentSearchBar } from "@/components/search-bar";
import { Library } from "@/components/library";
import { guideSummaries, libraryStats } from "@/lib/guides";

const PILLARS = [
  {
    icon: FileCheck2,
    title: "Researched, not summarized",
    body: "Each pre-built guide is assembled from official documentation and labeled Docs-Based. Tested claims are kept separate from docs-based notes and open questions.",
  },
  {
    icon: Bot,
    title: "Agent vs. human, stated plainly",
    body: "Every step names its owner. Agents draft, validate, and diagnose; humans sign in, click Create, pass MFA, and accept terms.",
  },
  {
    icon: ShieldAlert,
    title: "Blockers before you hit them",
    body: "Exact error strings like redirect_uri_mismatch and the 7-day Google testing-mode token expiry, each with a concrete fix.",
  },
];

export default function HomePage() {
  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="bg-dot-grid bg-dot-grid-fade pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {libraryStats.total} hand-researched guides · {libraryStats.verified} portal-verified · {libraryStats.docsBased} docs-based
            </div>

            <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-zinc-900 sm:text-[56px] sm:leading-[1.05]">
              Know exactly what it takes to ship your OAuth app.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-zinc-600 sm:text-lg">
              Every provider has a different path to a working OAuth connection — five minutes for GitHub, six weeks
              for Gmail. OAuth Path gives you the steps, the wait, the blockers, and what an agent can do for you.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-2xl">
            <AgentSearchBar />
            <p className="mt-4 text-center text-xs text-zinc-500">
              Unknown app? A live agent drafts the same structured guide in about 30 seconds.{" "}
              <Link href="/generate" className="font-medium text-zinc-700 underline-offset-2 hover:underline">
                How the live agent works
              </Link>
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { value: "5 min → 6 weeks", label: "Typical setup-to-approval range" },
              { value: "5 apps", label: "Researched, varied, ready to share" },
              { value: "Any app", label: "Live-generated on demand" },
            ].map((stat) => (
              <div key={stat.label} className="card px-4 py-4 text-center">
                <p className="text-lg font-semibold tracking-tight text-zinc-900">{stat.value}</p>
                <p className="mt-0.5 text-xs text-zinc-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Library guides={guideSummaries} />

      <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <div className="card overflow-hidden">
          <div className="grid gap-px bg-zinc-200 sm:grid-cols-3">
            {PILLARS.map((pillar) => (
              <div key={pillar.title} className="bg-white p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700">
                  <pillar.icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 text-sm font-semibold tracking-tight text-zinc-900">{pillar.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-zinc-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Live agent
            </div>
            <h2 className="mt-2 text-xl font-semibold tracking-tight">Name any app. Get the same guide structure.</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              The agent works from its knowledge of public documentation — it does not browse the web. Output is
              schema-validated, labeled Docs-Based, and never claims to be tested.
            </p>
          </div>
          <Link
            href="/generate"
            className="btn shrink-0 bg-white text-zinc-900 hover:bg-zinc-100"
          >
            Try the live agent
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
