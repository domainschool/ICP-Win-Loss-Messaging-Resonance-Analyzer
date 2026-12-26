# project_specs.md — ICP Win Loss & Messaging Resonance Analyzer

**Product Name:** ICP Win Loss & Messaging Resonance Analyzer  
**Design Metaphor:** Evidence Audit Desk (`instructions/design.md` takes strict priority)  
**Active Milestone:** Phase 1 — MVP 1 (Zero-Config Local Mock Workspace, testable before Tier 2/3)

---

## 1. Inputs

- **CRM Opportunity Records:** Account name, industry vertical, company segment (`Enterprise`, `Mid-Market`, `SMB`), ACV, outcome (`won` | `lost`), close date, primary competitor, persona role, deal stage, rep name, CRM loss reason, and unstructured CRM opportunity notes.
- **Buyer Interview Transcripts / Excerpts:** Optional post-mortem buyer quotes with speaker persona and interview date (intentionally incomplete on a subset of deals to surface survivorship bias).
- **Batch / Manual Ingestion:** Manual "Add Deal / Transcript" entry form and pasted JSON/CSV batch records (MVP 1 local preview; Tier 2 streaming NDJSON/SSE extraction).
- **Taxonomy Edits & Rules:** Messaging pillar definitions, descriptions, target personas, keywords, sandbox weights, low-sample threshold (`n < 8` default), and survivorship-bias coverage threshold (`30%` default).
- **ICP Filter Criteria:** Multi-select filters (Industry, Segment, Outcome, Persona, Competitor), date range presets, keyword search, `Contradictions Only`, and `Low-Sample Guardrail`.

## 2. Workflows

- **Tier 1 (MVP 1 — Current):** Zero-config local mock exploration in the Evidence Audit Desk shell with instant deterministic recalculation, `localStorage` persistence + reset, Claim-vs-Reality Diff inspection, local rule-based deal ingestion, Audit Queue contradiction triage, Taxonomy & Rules sandbox, and citation-backed Markdown/JSON GTM brief export.
- **Tier 2 (Post-MVP Approval):** Server-side LLM structured extraction (`POST /api/extract-signals`, `POST /api/analyze-batch`) using Gemini/OpenAI with verbatim quote grounding, NDJSON/SSE streaming batch progress, cancel/retry, and skeleton loaders.
- **Tier 3 (Post-MVP Approval):** Multi-tenant Supabase/Postgres persistence, immutable audit logs, middleware route guards & RBAC (`viewer`, `analyst`, `admin`), and unified Dark/Light Recharts analytics suite.

## 3. Tools & Integrations

- **Core Stack:** Vite, React, TypeScript (`strict: true`, zero `any`), pure CSS Custom Properties (`tokens.css` + flat-ledger styling adhering strictly to `design.md`).
- **Package Manager:** `pnpm` exclusively.
- **Hosting / Deployment:** `gh-pages` (`dist/` with `base: '/icp-win-loss-analyzer/'`) — push/deploy gated by explicit user confirmation.
- **Icons:** Lightweight `lucide-react` stroke icons paired with text labels (never color-only signaling).
- **Future Tier 2/3:** Server routes for Gemini/OpenAI structured extraction, Supabase/Postgres with RLS, Recharts visualizations, optional CRM/Slack/webhook exports.

## 4. Expected Outputs

- **Executive KPIs:** Filtered Deal Count, Baseline Win Rate (W/L breakdown), Average ACV, Top Winning Pillar (with Resonance Delta), and Top Loss Driver (with Deal-Breaker count).
- **Resonance Delta Matrix:** Per-pillar `Won %`, `Lost %`, `Resonance Delta (pp)`, `Win-Rate Lift vs. Baseline (pp)`, `Sample (n)` with `n < 8` caution indicators, and diverging ledger bars.
- **Bias & Evidence Guardrails:** Total deals, interview coverage %, closed-lost interview coverage %, survivorship-bias banner, low-sample pillar count, and `contradictionFlag` alerts (e.g., CRM "Price" loss vs. buyer interview security/integration blocker).
- **Claim-vs-Reality Diff & Evidence Drawer:** Side-by-side CRM note vs. buyer interview excerpt with matching quote highlights and reviewer disposition controls (`Confirmed`, `Re-tagged`, `Dismissed`).
- **Exportable GTM Brief:** Citation-backed Markdown and JSON executive briefs containing verified deal IDs, verbatim quotes, and statistical caveats.

## 5. Data Storage

- **MVP 1 (Current):** Deterministic in-memory fixture dataset (54 B2B opportunities, 6 canonical messaging pillars) with optional `localStorage` persistence for user edits and a one-click **Reset Demo Data** action.
- **Tier 2:** Server-side transient/batch processing with `.env.local` / server secrets (zero exposed API keys).
- **Tier 3:** Supabase/Postgres tables (`workspaces`, `workspace_members`, `deals`, `messaging_pillars`, `signal_attributions`, `analysis_runs`, `audit_decisions`) with RLS scoping and immutable audit logs.

## 6. Deployment Target

- **MVP 1 & Static Builds:** GitHub Pages (`dist/` published to `gh-pages` via `pnpm run deploy` with `base: '/icp-win-loss-analyzer/'`).
- **Tier 2/3:** Dedicated server/serverless host + managed Postgres when backend extraction routes and DB persistence are activated.

## 7. Definition of "Done" (MVP 1)

- Strict `pnpm exec tsc --noEmit` passes with zero errors and zero `any` usage.
- Deterministic analytics engine (`src/lib/resonanceEngine.ts`) verified by automated unit tests covering formulas, edge cases (`n = 0`, `n < 8`), and survivorship bias.
- `pnpm run build` succeeds cleanly.
- All 5 Evidence Audit Desk views (`Overview Matrix`, `Ingest & Stream`, `Audit Queue`, `Taxonomy & Rules`, `Export Brief`) work seamlessly in both Light Mode and Dark Mode.
- Strict compliance with `instructions/design.md`: `2px–6px` radii, `1px` hairline borders, zero ambient drop shadows, tabular monospace metrics, WCAG-compliant contrast, and zero default Shadcn/gradient styles.
- Zero exposed secrets and zero remote GitHub pushes/deployments performed without explicit user sign-off.

