export interface PromptItem {
  id: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  tierLabel: string;
  title: string;
  prompt: string;
}

export const PROMPT_SEQUENCE: PromptItem[] = [
  {
    id: '1.1',
    tier: 'Tier 1',
    tierLabel: 'MVP 1 — Zero-Config Local Mock Workspace',
    title: 'Prompt 1.1: Project Skeleton & Type-Safe Domain Contracts',
    prompt: `Create a web application for "ICP Win/Loss & Messaging Resonance Analyzer" using strict TypeScript (no \`any\`), clean component modularity, and zero external API dependencies.

Define domain types for:
- DealRecord (id, accountName, industry, segment, acv, outcome: 'won' | 'lost', closeDate, competitor, personaRole, stage, crmNote, interviewExcerpt)
- MessagingPillar (id, name, description, targetPersona)
- SignalAttribution (dealId, pillarId, polarity: 'reinforced_win' | 'neutral' | 'objection' | 'deal_breaker', confidence, quote)
- FilterState (industries, segments, outcomes, personas, competitors, searchQuery, minSampleWarningThreshold)

Seed a deterministic local mock dataset in \`src/data/mockDeals.ts\` containing at least 45 realistic B2B opportunities (mix of closed-won and closed-lost across FinTech, Healthcare IT, Manufacturing, and SaaS, plus Economic Buyer, Champion, Technical Evaluator, and Procurement personas) and 6 canonical messaging pillars (Speed-to-Value, Compliance & Governance, TCO & ROI, Integration Depth, Security Proof, Switching Ease).

Include a deterministic client-side aggregation utility \`src/lib/resonanceEngine.ts\` that calculates:
- Baseline Win Rate
- Mention Share per pillar
- Win-Rate Lift vs. Baseline (percentage points)
- Resonance Delta (win-mention share minus loss-mention share)
- Sample-size / low-confidence flag when \`n < 8\``,
  },
  {
    id: '1.2',
    tier: 'Tier 1',
    tierLabel: 'MVP 1 — Zero-Config Local Mock Workspace',
    title: 'Prompt 1.2: Core Workspace Layout, Filters & Instant State Changes',
    prompt: `Build the MVP 1 UI workspace on top of the mock dataset and \`resonanceEngine.ts\` with immediate client-side state updates:
1. Top Control Bar: ICP filters (Industry, Segment, Outcome, Persona, Competitor), live keyword search, a "Reset Filters" action, and a "Low-Sample Guardrail" toggle that highlights segments where deal count is below threshold.
2. KPI Strip: Filtered Deal Count, Win Rate, Avg ACV, Top Winning Pillar, and Top Loss Driver.
3. Messaging Resonance Matrix: A structured table/grid showing each messaging pillar, Won Mentions, Lost Mentions, Resonance Delta, Win-Rate Lift, and a confidence badge.
4. Evidence & Deal Drawer: Clicking any pillar or deal row opens a slide-over drawer displaying verbatim CRM notes, interview excerpts, deal IDs, and bias notes (e.g., flagging "price-only" loss notes that also mention missing SOC2/security proof).`,
  },
  {
    id: '1.3',
    tier: 'Tier 1',
    tierLabel: 'MVP 1 — Zero-Config Local Mock Workspace',
    title: 'Prompt 1.3: Interactive Deal Ingestion & Taxonomy Sandbox (Local State)',
    prompt: `Add two interactive local-state workflows so students can test GTM logic without leaving the browser:
1. "Add Deal / Transcript" modal that appends a new \`DealRecord\` to local React state and immediately recalculates all KPIs, deltas, and evidence drawers.
2. "Taxonomy Editor" drawer allowing users to rename messaging pillars, adjust polarity weights in a preview sandbox, or toggle a "Survorship Bias Warning" banner when closed-lost interview coverage is under 30%.`,
  },
  {
    id: '2.1',
    tier: 'Tier 2',
    tierLabel: 'MVP 2 — Server-Side Streams, Skeletons & LLM Extraction',
    title: 'Prompt 2.1: Environment Config, Server Routes & Loading Skeletons',
    prompt: `Upgrade the app from client-only mock state to a server-backed architecture with secure environment variable handling (documenting \`.env.local\` / server env vars; never expose API keys to the client).

Create server-side API endpoints/handlers for:
- \`POST /api/extract-signals\`: Accepts raw CRM opportunity notes and/or buyer interview transcripts, validates payloads, and runs structured LLM extraction.
- \`POST /api/analyze-batch\`: Processes arrays of deals asynchronously with concurrency limits, returning per-deal attributions, confidence scores, and needs-review flags.

Replace static mock-only rendering with skeleton loading states (\`DealTableSkeleton\`, \`MatrixSkeleton\`, \`DrawerSkeleton\`), error boundaries, and graceful fallback to the Tier 1 fixture dataset if no LLM key is configured.`,
  },
  {
    id: '2.2',
    tier: 'Tier 2',
    tierLabel: 'MVP 2 — Server-Side Streams, Skeletons & LLM Extraction',
    title: 'Prompt 2.2: Structured LLM Extraction with Gemini / OpenAI & Citation Grounding',
    prompt: `Implement provider-agnostic LLM extraction in \`src/lib/llmExtractor.ts\` supporting both Gemini and OpenAI via server environment variables (\`GEMINI_API_KEY\` / \`OPENAI_API_KEY\` and model selection).

Enforce strict JSON schema output so every extracted claim includes:
- \`pillarId\` mapped strictly to the workspace taxonomy (or \`unmapped_claim\` for human triage)
- \`polarity\` (\`reinforced_win\` | 'neutral' | 'objection' | 'deal_breaker')
- \`personaRole\` inferred from speaker/context
- \`evidenceQuote\` (exact substring grounded in the input note/transcript)
- \`contradictionFlag\` (true when CRM note cites "price" but interview excerpt cites security, integration, or champion churn)

Keep all win-rate, lift, and Resonance Delta math strictly deterministic on the server/engine—never ask the LLM to compute percentages.`,
  },
  {
    id: '2.3',
    tier: 'Tier 2',
    tierLabel: 'MVP 2 — Server-Side Streams, Skeletons & LLM Extraction',
    title: 'Prompt 2.3: Streaming Batch Ingestion & Async Job Progress',
    prompt: `Add an asynchronous CSV/JSON/Transcript Upload & Streaming Analysis workflow:
- Allow users to upload multi-row CRM exports or paste batch win/loss transcripts.
- Stream per-deal progress updates (NDJSON or SSE/chunked response) showing \`queued -> extracting -> grounded -> complete\` with live counters and cancel/retry support.
- Surface an "Audit Queue" tab for low-confidence extractions (\`confidence < 0.72\` or \`contradictionFlag === true\`) so reviewers can approve, reassign pillars, or edit evidence quotes before publishing to the resonance matrix.`,
  },
  {
    id: '3.1',
    tier: 'Tier 3',
    tierLabel: 'Enterprise Scale — Postgres/Supabase, Auth Guards, Recharts & Dark Mode',
    title: 'Prompt 3.1: Persistent Database Schema & Supabase/Postgres Layer',
    prompt: `Migrate persistence from in-memory/local state to Supabase/Postgres with multi-tenant workspace isolation:
- Design tables and SQL migrations for \`workspaces\`, \`workspace_members\`, \`deals\`, \`messaging_pillars\`, \`signal_attributions\`, \`analysis_runs\`, and \`audit_decisions\`.
- Add indexes on \`(workspace_id, industry, outcome)\`, \`(workspace_id, pillar_id)\`, and \`deal_id\` for fast slice aggregations.
- Implement server-side repository functions using parameterized queries / Supabase server clients, plus an idempotent import pipeline (deduplicating deals by \`workspace_id + external_crm_id\`) and immutable audit logs for taxonomy/attribution edits.`,
  },
  {
    id: '3.2',
    tier: 'Tier 3',
    tierLabel: 'Enterprise Scale — Postgres/Supabase, Auth Guards, Recharts & Dark Mode',
    title: 'Prompt 3.2: Middleware Route Guards & Role-Based Access Control (RBAC)',
    prompt: `Add authentication and middleware route guards protecting both UI routes (\`/workspace\`, \`/ingest\`, \`/audit\`, \`/settings/taxonomy\`) and API routes:
- Enforce session validation in middleware, redirecting unauthenticated requests to sign-in and returning \`401\`/\`403\` on API calls.
- Implement RBAC roles: \`viewer\` (read-only dashboards & evidence), \`analyst\` (run extractions, upload batches, resolve audit items), \`admin\` (edit pillar taxonomy, manage connectors, export datasets).
- Scope all queries and mutations strictly by the active \`workspace_id\` membership.`,
  },
  {
    id: '3.3',
    tier: 'Tier 3',
    tierLabel: 'Enterprise Scale — Postgres/Supabase, Auth Guards, Recharts & Dark Mode',
    title: 'Prompt 3.3: Recharts Analytics Suite & Unified Dark Mode',
    prompt: `Upgrade visualizations using Recharts and implement a unified, accessible Dark Mode system:
1. Build responsive Recharts views:
   - Diverging Bar / Resonance Delta Chart comparing Won vs. Lost mention share per messaging pillar.
   - Segment Heatmap / Scatter Matrix plotting Sample Size (\`n\`) vs. Win-Rate Lift (highlighting low-sample traps).
   - Quarterly Trend Line/Area Chart tracking Resonance Delta and Deal-Breaker rates over time.
   - Competitor Win-Loss Stacked Bar Chart with click-to-filter cross-highlighting.
2. Implement a unified Dark Mode toggle (\`light\` | \`dark\` | \`system\`) persisted in user preferences and synced with CSS design tokens so Recharts tooltips, axes, grids, drawers, and print/export views remain high-contrast without flash of unstyled content.`,
  },
];

