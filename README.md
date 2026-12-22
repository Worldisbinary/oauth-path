# OAuth Path

**Live URL:** _add your deployment URL here_  
**GitHub Repo URL:** https://github.com/Worldisbinary/oauth-path  
**Demo Video (optional):** _add a 2–3 minute Loom link here_

**OAuth app setup guides for AI agent builders — plus a live agent that writes one for any app you name.**

---

## Problem & Approach

A developer building an AI agent needs their users to connect an app. Before shipping, they have to answer:

- Is this a five-minute job or a six-week approval process?
- What will block me?
- Should I use a managed OAuth app, or register my own?
- What can my agent do versus what must a human do?

OAuth Path answers those questions in one place: five hand-researched guides for apps with very different setup paths (GitHub, Notion, Slack, Gmail, Salesforce), and a live agent that generates the same structured guide for any other app.

### Key product decisions

**1. Managed vs. custom OAuth is the headline, not a footnote.**  
Each guide opens with *Should you use Managed OAuth or bring your own Custom OAuth App?* with concrete conditions for each path and a managed-OAuth reality check covering shared rate limits. Recommendations vary by app (managed for GitHub and Gmail, custom for Slack and Salesforce, either for Notion).

**2. Agent vs. human split is a rule, not decoration.**  
Every step has an owner. Agents draft metadata, generate and validate redirect URIs, choose minimal scopes, parse error strings, draft reviewer submissions, and run smoke tests. Humans sign in with MFA, click **Create**, copy one-time secrets, pass CAPTCHA/identity checks, complete DNS verification, accept legal terms, record verification demos, and pay for compliance reviews. Anything requiring a signed-in session, legal acceptance, payment, or DNS control is assigned to a human even when it is technically scriptable.

**3. Evidence is honest by construction.**  
Guides carry `Verified`, `Docs-Based`, or `Uncertain`. **No guide in this submission claims `Verified`** because none was manually walked in a live provider portal. All five are `Docs-Based`, with `evidence.tested` left empty and all untested claims moved into `evidence.couldNotVerify`. The server also overrides live-agent output: `confidence` is forced to `docs-based`, `generatedBy` to `live-agent`, and `evidence.tested` to `[]`, whatever the model says about itself.

**4. One schema, one renderer.**  
`types/guide.ts` defines `OAuthGuide`; `lib/schema.ts` mirrors it in Zod. Hand-researched JSON files are validated at load time, and LLM output must pass the same schema before rendering. Static, cached, and live guides all render through the same `GuideView`.

**5. Blockers use literal error strings.**  
`redirect_uri_mismatch`, `missing_scope`, `object_not_found`, `bad_verification_code`, `account_invalid` — exact strings developers can search for at the moment something breaks.

**6. No database, no accounts.**  
Static guides are typed JSON in `data/guides/`. Live guides live in the browser (`localStorage`) and in share links (compressed into the URL hash). The deployment stays free on Vercel and the source of truth is reviewable in git.

---

## Local Setup

```bash
npm install
cp .env.example .env.local   # optional — the library works without any keys
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run lint
npm run build
npm run start
```

The pre-built library, guide pages, verification log, and cached Stripe sample work with **no environment variables**. Only the live agent (`/api/generate`) needs an LLM key.

### Environment variables

| Variable | Required | Default | Notes |
| --- | --- | --- | --- |
| `LLM_API_KEY` | live agent only | — | Any OpenAI-compatible provider |
| `LLM_BASE_URL` | no | `https://api.deepseek.com/v1` | Gemini: `https://generativelanguage.googleapis.com/v1beta/openai/` · OpenAI: `https://api.openai.com/v1` |
| `LLM_MODEL` | no | `deepseek-flash` | DeepSeek: `deepseek-flash` · Gemini: `gemini-3.8-flash` (fallback: `gemini-3.1-flash-lite`) · OpenAI: `gpt-4.1-mini` |
| `NEXT_PUBLIC_REPO_URL` | no | — | Adds a "Source" link to the nav |

Missing `LLM_API_KEY` never crashes the UI: `/api/generate` returns `missing_api_key` (503) and the page shows setup steps plus a link to the cached sample guide.

The live route uses a **90 second** provider timeout (`maxDuration = 120`), requests JSON mode and `reasoning_effort: "none"` for fast generation, automatically retries without `response_format` and/or `reasoning_effort` if a provider rejects those optional fields with a 400, and retries transient provider `503` responses with a short backoff.

---

## Routes

| Route | What it does |
| --- | --- |
| `/` | Hero with live-agent search bar, filterable library, how-it-works strip |
| `/guides/[slug]` | Full guide: summary card, managed-vs-custom decision, copyable config strip, interactive checklist, agent/human split, blockers, evidence footer, Share link + Download Markdown |
| `/generate` | Live agent UI with staged progress and mapped error handling; `?app=HubSpot&run=1` runs immediately |
| `/verification` | What was checked against docs, what was corrected, and what could not be verified |
| `/api/generate` | `POST { app }` → validated `OAuthGuide` JSON. `GET` → capability/model info |

---

## Evidence & Verification Findings

Full log on `/verification`.

### Tested in a live provider portal

**None.** No signed-in portal walkthrough was performed for this submission. Every guide's `evidence.tested` array is intentionally empty, and `confidence` is `docs-based`.

### Docs-based (researched from official documentation)

All five library guides and the cached Stripe live-agent sample:

- **GitHub** — OAuth App creation, single callback URL, one-time client secret, documented rate limits.
- **Notion** — Public vs. Internal integrations, capabilities instead of per-request scopes, Distribution tab / review, documented 3 req/s limit.
- **Slack** — app creation, redirect URL allowlist, bot scopes, install/reinstall behaviour, Manage Distribution, tiered rate limits.
- **Gmail (Google)** — OAuth client and consent screen fields, Testing mode limits (100 users, 7-day refresh expiry), restricted vs. sensitive scopes, CASA.
- **Salesforce** — Connected App setup, My Domain, consumer details verification, API Enabled, refresh-token policies, org API limits.
- **Stripe (cached live-agent sample)** — Connect OAuth client, `read_only` / `read_write`, token exchange, deauthorization.

### Corrected assumptions (from provider documentation)

| Common assumption | What the documentation shows |
| --- | --- |
| Google test users are fine for a pilot | Testing mode caps at 100 users and refresh tokens expire after **7 days** |
| OAuth apps support several callback URLs | GitHub OAuth Apps accept **exactly one**; GitHub Apps allow up to 10 |
| Slack needs App Directory review to distribute | Distribution is a separate toggle; direct install links work without review |
| Notion scopes are requested per authorization | Notion's authorize URL has **no scope parameter**; capabilities are set once on the integration |
| Every Salesforce Connected App needs security review | Review is only for AppExchange; what blocks teams is admin approval and `API Enabled` |

### Could not verify

Kept explicit in every guide's `evidence.couldNotVerify`:

- Portal UI details and exact console labels — documented, not observed in a signed-in portal.
- Salesforce Connected App propagation delay — no published SLA; community reports range from minutes to hours.
- Slack App Directory review duration — no SLA; community reports range from 2–8 weeks.
- Google CASA Tier 2 pricing — set by labs, commonly quoted around $500–$4,500/yr.
- Google verification turnaround, brand-verification thresholds, Notion review turnaround, and workspace admin-approval behaviour.

### Live-agent route checks

The route is exercised against a local OpenAI-compatible mock provider (no paid key required). Scenarios:

| Scenario | Expected result |
| --- | --- |
| Valid guide that claims `verified`, `hand-verified`, fake `tested`, empty redirect URI | `200`; server forces `docs-based` + `live-agent`, empties `tested`, restores default redirect URI |
| First response fails schema, second valid | `200` after one repair pass |
| Model never returns JSON | `422 invalid_json` after repair, with readable message |
| Provider rejects `reasoning_effort` / `response_format` with 400 | Retries without rejected field(s) and succeeds |
| Provider returns `401` | `502 upstream_auth` with key/base-URL guidance |
| No `LLM_API_KEY` | `503 missing_api_key` with setup instructions |
| Input shorter than 2 chars | `400 invalid_input` |

> **Note:** `.env.local` is gitignored. No API keys or secrets are committed anywhere in this repository. `.env.example` contains placeholders only.

---

## Known Limitations

- **All guides are docs-based.** No live provider portal was walked for this submission, so console paths, labels, and scope behaviour should be confirmed before production.
- **Timelines and prices are secondary sources.** No verification submissions were filed with Google, Slack, or Notion; figures are ranges with sources.
- **The live agent does not browse.** It works from model knowledge of public docs, so brand-new providers or recent console changes may be inaccurate. Schema and honesty guarantees hold; factual accuracy on obscure apps may not.
- **Managed OAuth notes are general.** They describe Composio's managed-app model; per-app availability and limits can change and should be checked against Composio's directory.
- **Share links are self-contained.** A live guide only opens for someone with the full link (payload in the hash) or generated it on that device. There is no server-side store by design.
- **No rate limiting on `/api/generate`.** Fine for a demo; add per-IP limits before exposing a paid key in production.

---

## Project Structure

```
app/
  page.tsx                 home: hero + library
  guides/[slug]/page.tsx   static guides + live-guide loader
  generate/page.tsx        live agent UI
  verification/page.tsx    verification log
  api/generate/route.ts    LLM route (validate, repair, normalise, provider fallbacks)
components/                nav, badge, copy, search, guide-card, library, guide-view, checklist, share-actions, generate-client
data/guides/*.json         5 hand-researched guides (all docs-based)
data/cached/stripe.json    cached live-agent sample
lib/                       schema (zod), guides loader, prompt, markdown export, share encoding, labels
types/guide.ts             OAuthGuide interface (single source of truth)
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development |
| `npm run build` | Production build (type-checks) |
| `npm run lint` | ESLint |
| `npm run start` | Serve the production build |
