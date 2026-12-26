# instructions.md — ICP Win/Loss & Messaging Resonance Analyzer

This file governs AI coding agents (Cursor, Claude Code, Lovable, Google Antigravity, etc.) building the **ICP Win/Loss & Messaging Resonance Analyzer** across MVP 1 (local mock workspace), MVP 2 (server-side LLM extraction & streaming), and Tier 3 (Supabase/Postgres, RBAC, Recharts, unified Dark Mode).

---

## Step 1: Define the Project First (Hard Gate)

Before writing **any** application code, you must:

1. Create a file called `project_specs.md` in the repository root.
2. Clearly define:
* **Inputs:** CRM closed-won/lost opportunity notes, buyer interview transcripts, CSV/JSON batch uploads, taxonomy edits, and ICP filter criteria.
* **Workflows:** Local mock exploration (Tier 1), structured LLM signal extraction + contradiction/audit review + NDJSON/SSE streaming batch ingestion (Tier 2), and multi-tenant workspace management + RBAC + Recharts analytics (Tier 3).
* **Tools & Integrations:** Vite, React, TypeScript, `pnpm`, `gh-pages`; server routes for Gemini/OpenAI structured extraction; Supabase/Postgres (Tier 3); optional external connectors/exports (CRM exports, Slack/webhook digests, automation runners).
* **Expected Outputs:** Baseline win rate, pillar mention share, Win-Rate Lift vs. baseline, Resonance Delta, low-sample/bias warnings, audit queue resolutions, and citation-backed evidence drawers.
* **Data Storage:** In-memory/local fixtures (Tier 1) -> server-side transient/batch processing with `.env` secrets (Tier 2) -> Supabase/Postgres tables with RLS/workspace scoping and immutable audit logs (Tier 3).
* **Deployment Target:** GitHub Pages (`dist/` via `gh-pages`) for static/client builds; separate server/DB host when Tier 2/3 backend routes and Postgres are active.
* **Definition of "Done":** Strict `tsc` pass, deterministic math separated from LLM extraction, zero exposed secrets, verified error/loading states, updated `explainer.md` and `Prompts.md`, and explicit user sign-off.


3. Display the full contents of `project_specs.md`.
4. **Wait for explicit user approval.** Do not write application code before approval.

---

## Step 2: Universal Coding Standards

* **Strict TypeScript:** Write all code in TypeScript. Never use `any`. Define explicit interfaces/types for API payloads, responses, component props, domain models (`DealRecord`, `MessagingPillar`, `SignalAttribution`, `FilterState`), and state transitions.
* **Modularity & Domain Separation:** Keep UI components presentation-focused. Isolate business logic, deterministic aggregation engines, LLM schema adapters, and data access into `src/lib/` and custom hooks (`src/hooks/`).
* **Deterministic Analytics Over LLM Math:** Never ask LLMs to compute win rates, lift percentages, or Resonance Deltas. Use LLMs strictly for structured pillar tagging, polarity classification, contradiction detection, and verbatim quote grounding; compute all metrics deterministically.
* **Bias & Evidence Guardrails:** Surface sample-size warnings (`n < 8`), missing-transcript/survivorship-bias indicators, and `contradictionFlag` alerts (e.g., CRM "price" loss vs. interview security/integration blocker).
* **Environment Security:** Never hardcode API keys or secrets. Use `.env` / `.env.local` for local development, keep LLM calls server-side in Tier 2+, and maintain an up-to-date `.env.example`.
* **Incremental Development:** Build foundational structure first, verify it compiles and runs, then layer features one prompt at a time.
* **Graceful Error Handling:** Implement skeleton loaders, React error boundaries, explicit empty states, and clean fallback behavior (including falling back to deterministic mock fixtures when LLM keys are absent).
* **Package Manager:** **ALWAYS use `pnpm`** for package installations, scaffolding (`pnpm create vite`), builds, and scripts (`pnpm run dev`, `pnpm run build`). Never use `npm` or `yarn`.

---

## Step 3: Deployment Standards (GitHub Pages)

Follow these standards for Vite-based deployments to GitHub Pages:

### 1. Environment Configuration

Set `base` in `vite.config.ts` to match the exact GitHub repository name (including leading and trailing slashes) so CSS, JS, and static assets resolve properly:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/icp-win-loss-analyzer/',
  plugins: [react()],
});

```

### 2. Deployment Tooling

Install `gh-pages` as a dev dependency with `pnpm`:

```bash
pnpm add -D gh-pages

```

Add the deployment scripts to `package.json`:

```json
{
  "scripts": {
    "predeploy": "pnpm run build",
    "deploy": "gh-pages -d dist"
  }
}

```

### 3. Launch Workflow (Confirmation Required)

Execute this 3-step sequence **only after** receiving explicit confirmation from the user:

1. **Source Sync:** Commit and push all source changes to the `main` branch.
2. **Execution:** Run `pnpm run deploy` to build `dist/` and publish to `gh-pages`.
3. **Activation:** In GitHub **Settings > Pages**, confirm the source branch is set to `gh-pages`.

### 4. Troubleshooting Checklist

* **Clean Build:** Resolve unused imports, dead variables, and strict `tsc --noEmit` errors before deploying.
* **Asset Errors:** Confirm `vite.config.ts` `base` matches the repository name verbatim and check SPA fallback/relative asset paths.

---

## Step 4: Release & GitHub Confirmation Gate

* **Local-First Verification:** Always test locally before proposing any GitHub push, PR merge, or production/Pages deployment.
* **Mandatory Ask Before GitHub:** Do **not** push code changes, open/update remote branches, or deploy to GitHub/production without asking for confirmation first—every single time.

---

## Step 5: Living Documentation (`explainer.md` & `Prompts.md`)

* **`explainer.md`:** Maintain as living architecture and teaching documentation. Update it whenever data schemas, scoring formulas, extraction contracts, auth/RBAC rules, or UI workflows change.
* **`Prompts.md`:** Append major new feature prompts, architectural pivots, and tier-upgrade instructions as development progresses so the build log remains reproducible for students and cohorts.