# OAuth Path — Submission Summary

**Live URL:** https://oauth-path-xi.vercel.app  
**GitHub Repo:** https://github.com/Worldisbinary/oauth-path

---

## Problem & Approach

Developers integrating OAuth for AI agents need to know whether an app is a quick setup or a weeks-long approval process, what will block them, and what an agent can automate versus what requires a human. OAuth Path answers those questions with five hand-researched setup guides for apps with very different OAuth paths (GitHub, Notion, Slack, Gmail, Salesforce) plus a live agent that generates the same structured guide for any other app.

Key product decisions:

- **Managed vs. custom OAuth is the headline.** Each guide starts with a clear recommendation and rate-limit tradeoffs.
- **Every step has an owner.** Agents draft metadata, redirect URIs, scopes, submissions, and smoke tests. Humans handle sign-in, MFA, CAPTCHA, legal acceptance, DNS, payments, and identity checks.
- **Evidence is honest by construction.** Guides use `Verified`, `Docs-Based`, or `Uncertain`. All five guides are `Docs-Based` because none was walked through a live provider portal. The server also forces live-agent output to `docs-based`, `live-agent`, and an empty `evidence.tested` array.
- **One schema, one renderer.** Static, cached, and live guides share the same validated structure.
- **Literal blocker errors.** Guides use exact error strings such as `redirect_uri_mismatch` and `missing_scope` so developers can search for them when something breaks.
- **No database or accounts.** Static guides are typed JSON; live guides are stored in `localStorage` and shareable URLs.

---

## What Works

- Filterable guide library with five complete guides.
- Structured guide view with managed-vs-custom guidance, agent/human ownership, scopes, redirect URI config, blockers, and evidence status.
- Live agent page that generates a schema-validated guide for any app name.
- Server-side normalization that prevents the model from claiming unsupported verification.
- Verification log page documenting what was checked and what remains unverified.
- Provider hardening: 90s timeout, fallback when `reasoning_effort` or `response_format` is rejected, and retry with backoff for transient `503` responses.
- Production deployment on Vercel with environment variables configured.

---

## Verification Log

- `npm run lint` — passed
- `npm run build` — passed
- Local routes checked — all main pages and APIs returned `200`
- Live generation tested locally and on production — Linear guide generated, validated, and normalized to `docs-based` with empty `evidence.tested`
- Headless browser check — confirmed the earlier runtime error is fixed
- Production routes checked on https://oauth-path-xi.vercel.app — `/`, all five guide pages, `/generate`, `/verification`, and `/api/generate` returned `200`
- Production live generation checked — `POST /api/generate` for Linear returned `200`
- `.env.local` is gitignored; no secrets or API keys are tracked in the repository

---

## Limitations

- **All guides are docs-based.** No live provider portal was walked for this submission, so console paths, labels, and scope behavior should be confirmed before production use.
- **Timelines and prices are secondary sources.** No verification submissions were filed with Google, Slack, or Notion; figures are ranges with sources.
- **The live agent does not browse.** It relies on model knowledge of public documentation, so brand-new providers or recent console changes may be inaccurate.
- **Live generation depends on the configured LLM provider.** The deployment currently uses `gemini-3.1-flash-lite` because `gemini-3.8-flash` hit its free-tier daily quota. Provider outages or quota exhaustion surface as clean errors.
- **No database or accounts.** Saved live guides are browser-local or embedded in share links.
- **No rate limiting on `/api/generate`.** Fine for a demo; add per-IP limits before exposing a paid key in production.
- **No demo video included.**
