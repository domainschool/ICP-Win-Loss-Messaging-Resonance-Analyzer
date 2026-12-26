# ICP Win-Loss & Messaging Resonance Analyzer

An executive **Evidence Audit Desk** for analyzing B2B closed-won and closed-lost opportunities, separating claim frequency from actual win-rate impact, and surfacing CRM-vs-buyer contradictions with deterministic math.

**Live GitHub Pages URL:** https://domainschool.github.io/ICP-Win-Loss-Messaging-Resonance-Analyzer/

## Features (MVP 1 — Local Evidence Audit Desk)

- **Overview Matrix:** ICP multi-filter bar (Industry, Segment, Outcome, Persona, Competitor, Date Period, Keyword Search), statistical Guardrail Rail (`n < 8` low-sample alerts, survivorship-bias warning, Contradictions filter), KPI strip, **Resonance Delta Matrix** with diverging ledger bars, and sortable Opportunity Ledger.
- **Evidence Drawer & Claim-vs-Reality Diff Card:** Click any pillar or deal row to inspect verbatim CRM opportunity notes side by side against buyer interview excerpts, with quote highlights and reviewer disposition controls.
- **Ingest & Stream:** Add individual opportunities or batch-import JSON arrays with immediate deterministic recalculation and rule-based local attribution preview.
- **Audit Queue:** Human-in-the-loop triage for low-confidence claims (`< 72%`), unmapped claims, and CRM-vs-interview contradictions.
- **Taxonomy & Rules:** Rename canonical messaging pillars, adjust sandbox weights, and tune guardrail thresholds (`n` floor and survivorship-bias coverage %).
- **Export Brief:** Copy or download citation-backed Markdown and JSON GTM briefs reflecting the active ICP slice.
- **About & Guide:** Interactive 8-slide educational deck covering the business problem, required domain knowledge, architecture, stakeholders, commercial valuations, college/resume strategy, verbatim prompt runway (with copy buttons), and further enhancements.
- **Unified Light & Dark Mode:** Strictly adheres to `instructions/design.md` flat-ledger tokens (`2px–6px` radii, `1px` hairline borders, zero ambient drop shadows, tabular monospace metrics).

## Local Development

Always use **`pnpm`**:

```bash
pnpm install
pnpm run dev
```

## Verification & Build

```bash
pnpm exec tsc --noEmit
pnpm test
pnpm run build
```

## Deployment (GitHub Pages)

```bash
pnpm run deploy
```

Ensure **Settings → Pages** in the GitHub repository points to the `gh-pages` branch.
