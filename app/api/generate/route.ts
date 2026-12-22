import { NextResponse } from "next/server";
import { parseGuide } from "@/lib/schema";
import {
  buildRepairPrompt,
  buildSystemPrompt,
  buildUserPrompt,
  normaliseGeneratedGuide,
  preprocessModelOutput,
} from "@/lib/prompt";
import { slugify } from "@/lib/utils";
import type { GenerateErrorCode, GenerateResponse, OAuthGuide } from "@/types/guide";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAX_INPUT_LENGTH = 120;

interface LlmConfig {
  apiKey: string | undefined;
  baseUrl: string;
  model: string;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string };
}

function getConfig(): LlmConfig {
  return {
    apiKey: process.env.LLM_API_KEY?.trim() || undefined,
    baseUrl: (process.env.LLM_BASE_URL?.trim() || "https://api.deepseek.com/v1").replace(/\/+$/, ""),
    model: process.env.LLM_MODEL?.trim() || "deepseek-flash",
  };
}

/** Strip markdown fences and surrounding prose that some models still emit. */
function extractJson(raw: string): unknown {
  let text = raw.trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) text = fenced[1].trim();

  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) {
    text = text.slice(first, last + 1);
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

class UpstreamError extends Error {
  code: GenerateErrorCode;
  constructor(code: GenerateErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

async function callLlm(config: LlmConfig, messages: ChatMessage[]): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);

  const request = (useJsonMode: boolean, useReasoningEffort: boolean) =>
    fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.2,
        ...(useReasoningEffort ? { reasoning_effort: "none" } : {}),
        messages,
        ...(useJsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: controller.signal,
    });

  const mentionsReasoningEffort = (body: string) => {
    const lower = body.toLowerCase();
    return (
      lower.includes("reasoning_effort") ||
      lower.includes("reasoning effort") ||
      lower.includes("thinking level") ||
      lower.includes("thinking_level") ||
      lower.includes("thinking budget") ||
      lower.includes("thinking_budget")
    );
  };
  const mentionsJsonMode = (body: string) =>
    body.toLowerCase().includes("response_format") || body.toLowerCase().includes("json_object");

  try {
    let useJsonMode = true;
    let useReasoningEffort = true;
    let response = await request(useJsonMode, useReasoningEffort);
    let rejectedBody: string | null = null;

    // Some OpenAI-compatible providers reject response_format or reasoning_effort.
    // Detect the rejected optional field(s) from the 400 body and retry without them,
    // rather than failing the whole generation on a fast-config hint.
    if (response.status === 400) {
      const body = await response.text();
      const rejectsReasoning = mentionsReasoningEffort(body);
      const rejectsJson = mentionsJsonMode(body);

      if (rejectsReasoning || rejectsJson) {
        if (rejectsReasoning) useReasoningEffort = false;
        if (rejectsJson) useJsonMode = false;
        response = await request(useJsonMode, useReasoningEffort);

        if (response.status === 400) {
          const secondBody = await response.text();
          const secondRejectsReasoning = useReasoningEffort && mentionsReasoningEffort(secondBody);
          const secondRejectsJson = useJsonMode && mentionsJsonMode(secondBody);
          if (secondRejectsReasoning || secondRejectsJson) {
            useReasoningEffort = false;
            useJsonMode = false;
            response = await request(false, false);
          } else {
            rejectedBody = secondBody;
          }
        }
      } else {
        rejectedBody = body;
      }
    }

    // Providers can return transient 503 "high demand" responses. Retry a few
    // times with a short backoff using the same payload before surfacing the error.
    let transientAttempts = 0;
    while (response.status === 503 && transientAttempts < 3) {
      transientAttempts += 1;
      await new Promise((resolve) => setTimeout(resolve, 500 * transientAttempts));
      rejectedBody = null;
      response = await request(useJsonMode, useReasoningEffort);
    }

    if (!response.ok) {
      const body = rejectedBody ?? (await response.text());
      if (response.status === 401 || response.status === 403) {
        throw new UpstreamError(
          "upstream_auth",
          "The LLM provider rejected LLM_API_KEY. Check that the key is valid and matches LLM_BASE_URL.",
        );
      }
      if (response.status === 429) {
        throw new UpstreamError(
          "upstream_rate_limit",
          "The LLM provider rate-limited this request. Wait a moment and try again, or check your plan's quota.",
        );
      }
      if (response.status === 400) {
        throw new UpstreamError("upstream_error", `Provider rejected the request (400): ${body.slice(0, 300)}`);
      }
      throw new UpstreamError(
        "upstream_error",
        `The LLM provider returned ${response.status}: ${body.slice(0, 300)}`,
      );
    }

    const data = (await response.json()) as ChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new UpstreamError("upstream_error", "The LLM provider returned an empty response.");
    }
    return content;
  } catch (error) {
    if (error instanceof UpstreamError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new UpstreamError("upstream_error", "The LLM provider timed out after 90 seconds. Try again.");
    }
    throw new UpstreamError(
      "upstream_error",
      `Could not reach the LLM provider at ${config.baseUrl}. Check LLM_BASE_URL and your network.`,
    );
  } finally {
    clearTimeout(timeout);
  }
}

function fail(code: GenerateErrorCode, error: string, status: number) {
  return NextResponse.json<GenerateResponse>({ ok: false, code, error }, { status });
}

export async function GET() {
  const config = getConfig();
  return NextResponse.json({
    configured: Boolean(config.apiKey),
    model: config.model,
    baseUrl: config.baseUrl,
  });
}

export async function POST(request: Request) {
  const config = getConfig();

  if (!config.apiKey) {
    return fail(
      "missing_api_key",
      "No LLM_API_KEY is configured. Copy .env.example to .env.local, set LLM_API_KEY (and optionally LLM_BASE_URL and LLM_MODEL), then restart the dev server. The pre-built library and sample guides work without a key.",
      503,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("invalid_input", "Request body must be JSON like { \"app\": \"HubSpot\" }.", 400);
  }

  const rawInput =
    typeof body === "object" && body !== null && "app" in body
      ? String((body as { app: unknown }).app ?? "")
      : "";

  const appInput = rawInput.trim().replace(/\s+/g, " ");
  if (appInput.length < 2) {
    return fail("invalid_input", "Enter an app name or website URL (at least 2 characters).", 400);
  }
  if (appInput.length > MAX_INPUT_LENGTH) {
    return fail("invalid_input", `Keep the app name or URL under ${MAX_INPUT_LENGTH} characters.`, 400);
  }

  const today = new Date().toISOString().slice(0, 10);
  const slug = `live-${slugify(appInput) || "app"}-${Math.random().toString(36).slice(2, 6)}`;

  const messages: ChatMessage[] = [
    { role: "system", content: buildSystemPrompt() },
    { role: "user", content: buildUserPrompt(appInput, today) },
  ];

  let guide: OAuthGuide | null = null;

  try {
    let raw = await callLlm(config, messages);
    let json = extractJson(raw);
    let parsed = parseGuide(preprocessModelOutput(json, today));

    if (!parsed.ok) {
      // One repair pass. If the model still cannot satisfy the contract, fail loudly rather than render junk.
      messages.push({ role: "assistant", content: raw });
      messages.push({ role: "user", content: buildRepairPrompt(raw, parsed.issues) });
      raw = await callLlm(config, messages);
      json = extractJson(raw);
      parsed = parseGuide(preprocessModelOutput(json, today));
    }

    if (!parsed.ok) {
      const detail =
        json === null
          ? "the model did not return parseable JSON"
          : `the output did not match the guide schema (${parsed.issues.slice(0, 3).join("; ")})`;
      return fail(
        "invalid_json",
        `After one repair attempt, ${detail}. This is usually a model-capability issue — try a stronger LLM_MODEL.`,
        422,
      );
    }

    guide = normaliseGeneratedGuide(parsed.guide, appInput, slug, today);
  } catch (error) {
    if (error instanceof UpstreamError) {
      const status = error.code === "upstream_rate_limit" ? 429 : error.code === "upstream_auth" ? 502 : 502;
      return fail(error.code, error.message, status);
    }
    return fail("unknown", "Unexpected error while generating the guide. Try again.", 500);
  }

  return NextResponse.json<GenerateResponse>({ ok: true, guide });
}
