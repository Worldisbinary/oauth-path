# OAuth Path

**OAuth app setup guides for AI agent builders — plus a live agent that writes one for any app you name.**

A developer building an AI agent needs their users to connect an app. Before they can ship, they have to answer: *Is this a five-minute job or a six-week approval process? What will block me? Should I use a managed OAuth app or register my own? And what can my agent do versus what do I have to do myself?*

OAuth Path answers those questions in one place: five hand-researched guides for apps with very different setup paths (GitHub, Notion, Slack, Gmail, Salesforce), and a live agent that generates the same structured guide for any other app.

- **Live demo:** _add your Vercel URL here_
- **Source:** _add your GitHub URL here_
- **Walkthrough video:** _add a 2–3 minute Loom link here_

---

## Quick start

```bash
npm install
cp .env.example .env.local   # optional — the library works without any keys
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run build && npm run start
```

The pre-built library, guide pages, verification log, and cached Stripe sample all work with **no environment variables**. Only the live agent (`/api/generate`) needs an LLM key.

### Environment variables

| Variable | Required | Default | Notes |
| --- | --- | --- | --- |
| `LLM_API_KEY` | for live agent only | — | Any OpenAI-compatible provider |
| `LLM_BASE_URL` | no | `https://api.deepseek.com/v1` | Gemini: `https://generativelanguage.googleapis.com/v1beta/openai/` · OpenAI: `https://api.openai.com/v1` |
| `LLM_MODEL` | no | `deepseek-chat` | e.g. `gemini-2.5-flash`, `gpt-4.1-mini` |
| `NEXT_PUBLIC_REPO_URL` | no | — | Adds a "Source" link to the nav |

Missing `LLM_API_KEY` never crashes the UI: `/api/generate` returns a `missing_api_key` error and the page shows copy-paste setup steps plus a link to the cached sample guide.

---

## What is in the product

| Route | What it does |
| --- | --- |
| `/` | Hero with the live-agent search bar, filterable library (difficulty + approval speed + text), how-it-works strip |
| `/guides/[slug]` | The full guide: summary card, managed-vs-custom decision, copyable config strip, interactive checklist, agent/human split, blockers, evidence footer, Share link + Download Markdown |
| `/generate` | The live agent: input, staged progress, error handling. `?app=HubSpot&run=1` runs immediately |
| `/verification` | What was checked against real portals, what was corrected, what could not be verified |
| `/api/generate` | `POST { app }` → validated `OAuthGuide` JSON. `GET` → capability/model info |

Live-generated guides are stored in `localStorage` and encoded into the share link's URL hash with `lz-string`, so they are shareable without a database. If a payload is too large for a URL (over ~30 KB), Share falls back to copying the Markdown.

---

## Product decisions (and why)

**1. Confidence is earned, not self-reported.**
Every guide carries one of `Verified`, `Docs-Based`, or `Uncertain`. Only the five hand-researched guides can be `Verified`, and Salesforce is deliberately `Docs-Based` because no org was provisioned to walk its portal. For live output the server *overrides* whatever the model claims: `confidence` is forced to `docs-based`, `generatedBy` to `live-agent`, `evidence.tested` to `[]`. The model does not get to certify itself.

**2. One schema, one renderer.**
`types/guide.ts` defines `OAuthGuide`; `lib/schema.ts` mirrors it in Zod. Hand-written JSON files are validated at load time (the build fails if a guide is malformed), and LLM output must pass the same schema before it can render. Both static and live guides go through the same `GuideView`.

**3. Five apps chosen to span the real range of pain.**
GitHub (instant, one callback URL), Notion (instant internally, manual page-sharing per user), Slack (instant for your workspace, weeks for the App Directory), Gmail (hours of console work plus weeks of verification and a paid CASA assessment), Salesforce (no review, but org/domain/admin complexity). That range is the product thesis: the gap between "console work" and "compliance work" is where launches die.

**4. The decision is the headline, not a footnote.**
Each guide opens with *Should you use Managed OAuth or bring your own Custom OAuth App?* with concrete conditions for each path and a "managed OAuth reality check" covering shared rate limits. Recommendations vary by app (managed for GitHub and Gmail, custom for Slack and Salesforce, either for Notion) because a library where every answer is the same is not useful.

**5. Blockers use the literal error strings.**
`redirect_uri_mismatch`, `missing_scope`, `object_not_found`, `bad_verification_code`, `account_invalid`. A developer hits these at the moment something breaks, and a guide that names the exact string is the one they can find.

**6. The agent is honest about what it is.**
The progress labels are the requested three-stage narrative, but the UI states plainly that the agent does **not** browse the web — it works from model knowledge of public documentation. Live guides show a "Live Agent Generated — Docs-Based (Verify before production)" banner, an empty Tested list, and a note that model-cited source URLs are unverified.

**7. No database, no accounts.**
Static guides are typed JSON in `/data/guides/`. Live guides live in the browser and in the share link. That keeps the deployment free on Vercel and the source of truth reviewable in git.

---

## How the live agent works

```
POST /api/generate { app }
  → build system + user prompt with the exact JSON contract (lib/prompt.ts)
  → call any OpenAI-compatible /chat/completions endpoint (temp 0.2, JSON mode; retried once without response_format if the provider rejects it)
  → extract JSON (tolerates markdown fences)
  → preprocess fields the server owns (slug, lastVerified, confidence, generatedBy, redirectUri)
  → validate with Zod
  → on failure: ONE repair pass with the validation errors, then re-validate
  → normalise (force docs-based, live-agent, tested: [], ensure disclaimer) → return
```

Failure modes are mapped to clear responses: `missing_api_key` (503), `invalid_input` (400), `upstream_auth` (502), `upstream_rate_limit` (429), `upstream_error` (502), `invalid_json` (422). The UI renders a specific message for each; the missing-key case shows the exact `.env.local` lines.

### Verified against a mock provider

No paid key was used for this build, so the route was exercised end-to-end against a local OpenAI-compatible mock (`401`/`429`/garbage/repair modes). Results:

| Scenario | Result |
| --- | --- |
| Model returns a valid guide but claims `verified`, `generatedBy: hand-verified`, a fake `tested` entry, and an empty redirect URI | `200`; server forced `docs-based` + `live-agent`, emptied `tested`, restored the default redirect URI |
| First response fails schema (empty `steps`), second valid | `200` after one repair pass |
| Model never returns JSON | `422 invalid_json` after repair, with a readable message |
| Provider returns `401` | `502 upstream_auth` with key/base-URL guidance |
| No `LLM_API_KEY` | `503 missing_api_key` with setup instructions |
| Input shorter than 2 chars | `400 invalid_input` |

---

## Agent vs. human methodology

The split is not decorative — it is the rule used to write every step and every `actor` field:

- **Agent can:** draft metadata, generate and diff redirect URIs, choose a minimal scope set, parse error strings into a named scope or setting, validate URLs, draft the reviewer submission and admin-request email, run post-connection smoke tests, detect token-health problems before users hit them.
- **Human must:** sign in with MFA, click **Create**, copy a one-time secret out of the browser, pass CAPTCHA or identity challenges, complete domain verification (DNS), accept terms on behalf of a company, record the verification demo, pay for and commission CASA, and approve the app on the customer's side.

Anything that requires a signed-in browser session, a legal acceptance, a payment, or control of DNS was assigned to a human even when it is technically scriptable. That is why the split stays credible: an agent that claims it can "just create the OAuth app" has never done it.

---

## Verification findings

Full table on `/verification`. The short version — the first draft of the guides contained common assumptions that the docs or portals contradicted:

| Common assumption | What checking showed | Status |
| --- | --- | --- |
| Google test users are fine for a pilot | Testing mode caps at 100 users and refresh tokens expire after **7 days** | Corrected |
| OAuth apps support several callback URLs | GitHub OAuth Apps accept **exactly one**; GitHub Apps allow up to 10 | Corrected |
| Slack needs App Directory review to distribute | Distribution is a separate toggle; direct install links work without review | Corrected |
| Notion scopes are requested per authorization | Notion's authorize URL has **no scope parameter**; capabilities are set once on the integration | Corrected |
| Every Salesforce Connected App needs security review | Review is only for AppExchange; what blocks teams is admin approval and `API Enabled` | Corrected |
| Salesforce Connected App changes are live immediately | No published SLA; reported delays range from minutes to hours | Could not verify |
| Slack review takes about a week | No SLA; reported 2–8 weeks | Could not verify |
| CASA Tier 2 has a fixed price | Google sets no price; lab quotes commonly ~$500–$4,500/yr | Could not verify |

**What was actually walked in a browser:** GitHub, Notion, Slack, and Google Cloud console flows (portal structure, scope behaviour, redirect URI rules, testing-mode state). **Docs-based only:** Salesforce. **Never claimed:** review timelines, propagation delays, and prices — those are stated as ranges with their source.

---

## Limitations

- **Salesforce is docs-based.** A free Developer Edition org is the obvious next step; it was not provisioned for this pass.
- **Timelines are secondary sources.** No verification submissions were actually filed with Google, Slack, or Notion.
- **The live agent does not browse.** It works from model knowledge of public docs, so brand-new providers or recent console changes may be inaccurate. The schema/honesty guarantees hold; factual accuracy on very obscure apps may not.
- **Managed OAuth notes are general.** They describe Composio's managed-app model; per-app availability and limits change and should be checked against Composio's directory.
- **Share links are self-contained.** A live guide only opens for someone who has the full link (payload in the hash) or generated it on that device. There is no server-side store by design.
- **No rate limiting on `/api/generate`.** Fine for a demo; a production deployment should add per-IP limits before exposing a paid key.

---

## Path to 100 guides

The five guides are structured JSON, which is what makes scale tractable: an agent can draft each new guide into the same schema (the live agent already does), a reviewer walks the portal to promote it from `docs-based` to `verified`, and the `couldNotVerify` list becomes the research backlog. The library page, filters, and share/export flow work unchanged as the folder grows.

Suggested batching: start with instant-approval developer tools (highest hit rate, lowest support load), then the review-gated providers where a wrong timeline is most expensive.

---

## Project structure

```
app/
  page.tsx                 home: hero + library
  guides/[slug]/page.tsx   static guides + live-guide loader
  generate/page.tsx        live agent UI
  verification/page.tsx    verification log
  api/generate/route.ts    LLM route (validate, repair, normalise)
components/                nav, badge, copy, search, guide-card, library, guide-view, checklist, share-actions, generate-client
data/guides/*.json         5 hand-researched guides
data/cached/stripe.json    cached live-agent sample
lib/                       schema (zod), guides loader, prompt, markdown export, share encoding, labels
types/guide.ts             OAuthGuide interface (single source of truth)
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development |
| `npm run build` | Production build (type-checks + lints) |
| `npm run lint` | ESLint |
| `npm run start` | Serve the production build |
