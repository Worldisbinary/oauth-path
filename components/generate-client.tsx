"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Braces,
  CheckCircle2,
  CircleAlert,
  KeyRound,
  Loader2,
  ShieldAlert,
  Sparkles,
  Terminal,
} from "lucide-react";
import { saveLocalGuide } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { GenerateErrorCode, GenerateResponse } from "@/types/guide";

const STAGES = [
  "Searching official developer docs…",
  "Analyzing OAuth requirements & approval timelines…",
  "Generating shareable guide…",
  "Validating against the guide schema…",
];

const STAGE_MS = 2200;

interface Capability {
  configured: boolean;
  model: string;
  baseUrl: string;
}

interface Failure {
  code: GenerateErrorCode;
  message: string;
}

const HONESTY_POINTS = [
  {
    icon: Bot,
    title: "Works from documentation knowledge",
    body: "The agent does not browse the web. It draws on what it knows about public developer docs, so very new or very obscure providers may be thin on detail.",
  },
  {
    icon: Braces,
    title: "Output is validated, not trusted",
    body: "The response must satisfy the same schema as the hand-researched library guides, or it gets one repair pass and then fails loudly with the validation errors.",
  },
  {
    icon: ShieldAlert,
    title: "Never claims to be verified",
    body: "The server forces confidence to Docs-Based and marks Tested as empty, whatever the model says about itself.",
  },
];

export function GenerateClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialApp = (searchParams.get("app") ?? "").slice(0, 120);
  const autoRun = searchParams.get("run") === "1";

  const [app, setApp] = useState(initialApp);
  const [status, setStatus] = useState<"idle" | "running" | "error">("idle");
  const [stage, setStage] = useState(0);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [capability, setCapability] = useState<Capability | null>(null);

  const stageTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/generate")
      .then((response) => response.json() as Promise<Capability>)
      .then((data) => {
        if (!cancelled) setCapability(data);
      })
      .catch(() => {
        // The capability banner is optional; generation will surface a real error if needed.
      });
    return () => {
      cancelled = true;
      if (stageTimer.current) clearInterval(stageTimer.current);
    };
  }, []);

  const run = useCallback(
    async (appToRun: string) => {
      const trimmed = appToRun.trim();
      if (trimmed.length < 2) return;

      setStatus("running");
      setStage(0);
      setFailure(null);

      if (stageTimer.current) clearInterval(stageTimer.current);
      stageTimer.current = setInterval(() => {
        setStage((current) => Math.min(current + 1, STAGES.length - 1));
      }, STAGE_MS);

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ app: trimmed }),
        });

        const payload = (await response.json()) as GenerateResponse;

        if (!payload.ok) {
          if (stageTimer.current) clearInterval(stageTimer.current);
          setFailure({ code: payload.code, message: payload.error });
          setStatus("error");
          return;
        }

        saveLocalGuide(payload.guide);
        if (stageTimer.current) clearInterval(stageTimer.current);
        setStage(STAGES.length - 1);
        router.push(`/guides/${payload.guide.slug}`);
      } catch {
        if (stageTimer.current) clearInterval(stageTimer.current);
        setFailure({
          code: "unknown",
          message: "Could not reach the generator. Check your network connection and try again.",
        });
        setStatus("error");
      }
    },
    [router],
  );

  useEffect(() => {
    if (!autoRun || !initialApp || startedRef.current) return;
    startedRef.current = true;
    void run(initialApp);
  }, [autoRun, initialApp, run]);

  const running = status === "running";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-10 pt-10 sm:px-6">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          Live agent
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
          Name any app. Get the same structured guide.
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-zinc-600">
          Enter an app name or website that is not in the library. The agent drafts a full OAuth setup guide —
          difficulty, timeline, scopes, steps, blockers, and the agent-versus-human split — and labels it honestly as
          docs-based.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!running) void run(app);
            }}
            className="card p-4 sm:p-5"
          >
            <label htmlFor="app-input" className="label-caps">
              App name or website
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="app-input"
                value={app}
                onChange={(event) => setApp(event.target.value)}
                placeholder="e.g. HubSpot, Airtable, https://linear.app"
                disabled={running}
                autoComplete="off"
                spellCheck={false}
                maxLength={120}
                className="focus-ring h-11 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-[15px] placeholder:text-zinc-400 disabled:bg-zinc-50 disabled:text-zinc-500"
              />
              <button type="submit" disabled={running || app.trim().length < 2} className="btn-primary h-11 shrink-0 !px-5">
                {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {running ? "Working…" : "Generate guide"}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    capability ? (capability.configured ? "bg-emerald-500" : "bg-amber-500") : "bg-zinc-300",
                  )}
                />
                {capability
                  ? capability.configured
                    ? `Model: ${capability.model}`
                    : "No LLM key configured on this deployment"
                  : "Checking model configuration…"}
              </span>
              <span>Takes roughly 15–90 seconds</span>
            </div>
          </form>

          {/* Progress */}
          {running ? (
            <div className="card mt-4 overflow-hidden" role="status" aria-live="polite">
              <div className="flex items-center gap-3 border-b border-zinc-100 px-5 py-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </span>
                <div>
                  <p className="text-sm font-semibold tracking-tight text-zinc-900">
                    Researching {app.trim() || "this app"}…
                  </p>
                  <p className="text-xs text-zinc-500">You can stay on this page while the guide is generated.</p>
                </div>
              </div>

              <div className="px-5 py-4">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-700"
                    style={{ width: `${Math.round(((stage + 1) / STAGES.length) * 100)}%` }}
                  />
                </div>

                <ol className="mt-5 space-y-3">
                  {STAGES.map((label, index) => {
                    const done = index < stage;
                    const active = index === stage;
                    return (
                      <li key={label} className="flex items-center gap-3 text-sm">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        ) : active ? (
                          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
                        ) : (
                          <span className="h-4 w-4 shrink-0 rounded-full border border-zinc-200" />
                        )}
                        <span className={done ? "text-zinc-500" : active ? "font-medium text-zinc-900" : "text-zinc-400"}>
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                <p className="mt-5 rounded-lg border border-zinc-100 bg-zinc-50 px-3.5 py-3 text-xs leading-relaxed text-zinc-600">
                  <span className="font-medium text-zinc-800">How this works: </span>
                  the agent is not browsing the web. The progress labels describe what it is doing internally with its
                  knowledge of public documentation. Output is schema-validated and labeled Docs-Based.
                </p>
              </div>
            </div>
          ) : null}

          {/* Error */}
          {status === "error" && failure ? (
            <div className="card mt-4 overflow-hidden border-rose-200" role="alert">
              <div className="flex items-start gap-3 border-b border-rose-100 bg-rose-50 px-5 py-4">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="text-sm font-semibold text-rose-900">The guide could not be generated</p>
                  <p className="mt-1 text-sm leading-relaxed text-rose-800">{failure.message}</p>
                </div>
              </div>

              {failure.code === "missing_api_key" ? (
                <div className="px-5 py-4">
                  <p className="text-sm font-medium text-zinc-900">Set it up in three steps</p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-zinc-600">
                    <li>
                      Copy <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[12.5px]">.env.example</code>{" "}
                      to <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[12.5px]">.env.local</code>.
                    </li>
                    <li>Add your key. Any OpenAI-compatible provider works.</li>
                    <li>Restart the dev server (or redeploy) so the new environment variable is loaded.</li>
                  </ol>
                  <pre className="mt-3 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900 p-3.5 font-mono text-[12.5px] leading-relaxed text-zinc-100">
{`LLM_API_KEY=sk-your-key
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_MODEL=deepseek-flash`}
                  </pre>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link href="/guides/live-stripe-sample" className="btn-secondary">
                      <ArrowRight className="h-4 w-4" />
                      See a cached live-agent sample (Stripe)
                    </Link>
                    <Link href="/" className="btn-ghost">
                      Browse the library instead
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 px-5 py-4">
                  <button type="button" onClick={() => void run(app)} className="btn-primary">
                    Try again
                  </button>
                  <span className="text-xs text-zinc-500">
                    Error code: <code className="font-mono">{failure.code}</code>
                  </span>
                </div>
              )}
            </div>
          ) : null}

          {status === "idle" && !running ? (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-dashed border-zinc-200 bg-white/50 px-4 py-3.5">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
              <p className="text-sm leading-relaxed text-zinc-600">
                No key yet? Open the{" "}
                <Link
                  href="/guides/live-stripe-sample"
                  className="font-medium text-indigo-700 underline-offset-2 hover:underline"
                >
                  cached live-agent sample for Stripe
                </Link>{" "}
                to see exactly what a generated guide looks like.
              </p>
            </div>
          ) : null}
        </div>

        {/* Side panel */}
        <aside className="space-y-3">
          <div className="card p-5">
            <p className="label-caps">What the agent does</p>
            <ul className="mt-3 space-y-4">
              {HONESTY_POINTS.map((point) => (
                <li key={point.title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700">
                    <point.icon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-zinc-900">{point.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-zinc-600">{point.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <Terminal className="h-4 w-4 text-zinc-500" />
              Plug in your own model
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
              The route speaks the OpenAI chat-completions format, so DeepSeek, Gemini, OpenAI, or a local model all
              work with three environment variables.
            </p>
            <code className="mt-3 block rounded-lg border border-zinc-100 bg-zinc-50 px-3 py-2.5 font-mono text-[12px] leading-relaxed text-zinc-700">
              LLM_API_KEY
              <br />
              LLM_BASE_URL
              <br />
              LLM_MODEL
            </code>
          </div>
        </aside>
      </div>
    </main>
  );
}
