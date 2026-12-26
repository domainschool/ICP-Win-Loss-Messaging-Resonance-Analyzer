# design.md — ICP Win/Loss & Messaging Resonance Analyzer

This design specification defines the visual architecture, semantic tokens, typography, spatial rules, signature components, and screen blueprint for **ICP Win/Loss & Messaging Resonance Analyzer**. It is written to be fed directly into AI coding agents alongside `instructions.md` across MVP 1, MVP 2, and Enterprise Scale.

---

## 1. Design Concept & Philosophy

### Core Metaphor: **Evidence Audit Desk**

The interface is modeled on an **executive revenue-intelligence & evidence audit desk**—part archival ledger, part signal-calibration bench. Rather than feeling like a generic SaaS marketing dashboard filled with floating cards and SaaS gradients, every surface prioritizes **claim-to-evidence traceability**, **statistical skepticism**, and **scannable deal-outcome comparisons**.

### UX Principles

1. **Receipts Before Rhetoric:** Every headline Resonance Delta, win-rate lift, or objection score must sit adjacent to its sample count (`n`), confidence guardrails, and one-click access to verbatim CRM/interview evidence.
2. **Signal Over Chrome:** Noise-free structural framing keeps visual weight on outcome polarity (won vs. lost), ICP segmentation, and contradiction flags—never on decorative gradients or drop shadows.
3. **Progressive Auditability:** Analysts see a calm executive matrix first, expand deal-level diffs on demand, and resolve low-confidence or conflicting extractions in a focused triage drawer without losing filter context.

---

## 2. Color System & Semantic Tokens

All tokens support both **Light Mode (Default Audit Desk)** and **Dark Mode (Unified Enterprise Theme)** with CSS custom properties (`--bg-*`, `--text-*`, `--border-*`, `--signal-*`).

### Surface & Backgrounds

| Token | Light Mode (Hex / HSL) | Dark Mode (Hex / HSL) | Usage Role |
| --- | --- | --- | --- |
| `--bg-canvas` | `#F6F5F0` / `hsl(48, 27%, 95%)` | `#0F1216` / `hsl(214, 19%, 7%)` | Base archival workspace canvas |
| `--bg-surface` | `#FFFFFF` / `hsl(0, 0%, 100%)` | `#161B22` / `hsl(215, 21%, 11%)` | Primary raised panels, matrices, drawers |
| `--bg-subtle` | `#ECEAE2` / `hsl(47, 17%, 90%)` | `#1E252F` / `hsl(215, 22%, 15%)` | Recessed table headers, filter wells, code/quote blocks |
| `--bg-overlay` | `rgba(19, 25, 34, 0.48)` | `rgba(4, 7, 11, 0.72)` | Modal & drawer scrims |

### Brand Primary & Secondary

| Token | Light Mode | Dark Mode | Usage Role |
| --- | --- | --- | --- |
| `--brand-primary` | `#163A5F` / `hsl(210, 62%, 23%)` | `#5B9BD5` / `hsl(208, 60%, 60%)` | Primary CTAs, active tabs, selected ICP pills |
| `--brand-secondary` | `#8A5A2B` / `hsl(30, 52%, 36%)` | `#D49B54` / `hsl(33, 60%, 58%)` | Secondary accents, taxonomy/audit highlights, focus rings |

### Semantic Signals (Tailored Revenue & Evidence States)

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--signal-win` | `#1E6B4B` / `hsl(155, 56%, 27%)` | `#3FB984` / `hsl(153, 53%, 49%)` | Reinforced win / positive Resonance Delta |
| `--signal-loss` | `#9E2A2B` / `hsl(359, 58%, 39%)` | `#E06C75` / `hsl(355, 65%, 65%)` | Deal-breaker / negative Resonance Delta |
| `--signal-caution` | `#9A5B13` / `hsl(32, 78%, 34%)` | `#E5A93C` / `hsl(39, 77%, 57%)` | Low sample (`n < 8`), survivorship bias, needs audit |
| `--signal-info` | `#2B5B84` / `hsl(207, 51%, 34%)` | `#6CB2EB` / `hsl(207, 76%, 67%)` | Contradiction / cross-source note diff, metadata |

### Text Hierarchy

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--text-primary` | `#14191F` / `hsl(213, 21%, 10%)` | `#F0F3F6` / `hsl(210, 29%, 95%)` | Primary headings, deal names, core metrics |
| `--text-secondary` | `#434D59` / `hsl(213, 14%, 31%)` | `#B4BEC9` / `hsl(212, 16%, 75%)` | Descriptions, persona labels, secondary metadata |
| `--text-muted` | `#636E7B` / `hsl(212, 11%, 44%)` | `#7E8A97` / `hsl(211, 11%, 55%)` | Timestamps, helper captions, axis ticks |
| `--text-inverse` | `#FFFFFF` / `hsl(0, 0%, 100%)` | `#0F1216` / `hsl(214, 19%, 7%)` | Text on high-contrast primary buttons/badges |

### Contrast & Accessibility

* Body copy, table headers, and primary labels maintain **>= 7:1** contrast in Light Mode (WCAG AAA) and **>= 4.5:1** minimum (targeting AAA on primary text) in Dark Mode.
* Semantic signals are paired with **text labels or icons** (never color-only encoding) and use subtle tinted fills (`8–12%` opacity) with crisp borders so color-vision-deficient reviewers can distinguish wins, losses, and contradictions reliably.

---

## 3. Typography & Scale

### Font Families

* **Display & UI Sans:** `"Inter"`, `"Plus Jakarta Sans"`, system-ui, sans-serif.
* **Monospace (Metrics, IDs, Deltas, Citations):** `"JetBrains Mono"`, `"IBM Plex Mono"`, ui-monospace, monospace — with `font-variant-numeric: tabular-nums` enforced on all ACV values, win rates, deltas, and `n` counts.

### Type Scale Hierarchy

| Role | Size | Weight | Letter-Spacing | Line-Height | Font |
| --- | --- | --- | --- | --- | --- |
| Display / KPI Hero | `28px` (`1.75rem`) | `600` | `-0.025em` | `1.15` | Monospace / Sans |
| H1 (Page Title) | `22px` (`1.375rem`) | `600` | `-0.02em` | `1.25` | Sans |
| H2 (Section / Matrix) | `16px` (`1rem`) | `600` | `-0.01em` | `1.35` | Sans |
| H3 (Card / Drawer) | `14px` (`0.875rem`) | `600` | `-0.005em` | `1.4` | Sans |
| Body | `14px` (`0.875rem`) | `400` | `0em` | `1.55` | Sans |
| Caption / Micro | `12px` (`0.75rem`) | `500` | `0.02em` | `1.4` | Monospace / Sans |

---

## 4. Spatial System & Elevation

### Grid & Base Unit

* **Base Unit:** `4px` incremental scale (`space-1` = `4px`, `space-2` = `8px`, `space-3` = `12px`, `space-4` = `16px`, `space-6` = `24px`, `space-8` = `32px`).
* **Workspace Grid:** 12-column responsive layout with `16px` gutters on desktop and `24px` outer workspace padding.

### Component Spacing & Padding

* Compact data rows: `10px 12px` internal cell padding.
* Audit cards & matrix containers: `16px–20px` internal padding; `12px` gap between KPI tiles.
* Slide-over evidence drawers: `20px` header/footer padding, `16px` scroll body with `16px` section spacing.

### Elevation & Depth (Strict Flat-Ledger Tokens)

* **Border Radius:** `2px` (badges/tags), `4px` (inputs/buttons/rows), `6px` (panels/drawers) — **no pill-heavy SaaS bloat**.
* **Strokes:** `1px solid var(--border-hairline)` (`#D8D5CA` in light mode, `#2A3340` in dark mode); `1px solid var(--brand-primary)` on active focus (`2px` outer offset ring).
* **Shadows:** **Zero ambient drop shadows** in default states. Use flat hairline borders and subtle `1px` inset/offset register shifts (`box-shadow: inset 3px 0 0 var(--signal-info)`) for active selection and status rails.

---

## 5. Signature UI Components

### 1. Resonance Delta Matrix (Core Pillar Table)

* **Anatomical Layout:** Sticky pillar column + ICP/persona selector header + columns for `Won %`, `Lost %`, `Delta (pp)`, `Win Lift`, `Sample (n)`, and a compact horizontal diverging bar.
* **States:**
* *Default:* Hairline grid, tabular deltas, muted `n < 8` warning glyph.
* *Hover:* Subtle `--bg-subtle` row highlight + reveal "Inspect Evidence" action.
* *Active/Selected:* `3px` left accent bar in `--brand-primary` and row tint.
* *Disabled/Empty Slice:* `0.5` opacity with explicit "Insufficient deals in slice" label.


* **Workflow Impact:** Replaces multi-slide decks with one scannable comparison that exposes over-hyped claims immediately.

### 2. Claim-vs-Reality Diff Card (Contradiction Inspector)

* **Anatomical Layout:** Split two-column evidence block inside the drawer: Left = **CRM Opportunity Note** (with deal ID & rep); Right = **Buyer Interview Excerpt** (with persona & date); Top strip = `Contradiction Flag` pill (e.g., *CRM: Price* vs. *Buyer: Missing SOC2*).
* **States:**
* *Default:* `--signal-info` or `--signal-caution` top border.
* *Hover:* Highlights matching extracted quote spans across both columns.
* *Active/Resolved:* Marks reviewer disposition (`Confirmed`, `Re-tagged`, `Dismissed`) with audit timestamp.
* *Disabled:* Collapses unmapped notes when "Contradictions Only" is toggled off.


* **Workflow Impact:** Cuts manual win/loss reconciliation time and prevents reps' "price excuse" from hiding product/security gaps.

### 3. Confidence & Sample Guardrail Rail

* **Anatomical Layout:** Slim horizontal status strip above charts showing `Total Deals`, `Interview Coverage %`, `Low-Sample Pillars`, and a one-click `Audit Queue (N)` trigger.
* **States:**
* *Default:* Neutral slate/stone rail.
* *Hover:* Expands tooltip explaining statistical caveats (`n < 8` caution).
* *Active:* Filters workspace to flagged records.
* *Disabled:* Hidden only when no audit items exist.


* **Workflow Impact:** Prevents executives from over-indexing on tiny segments during quarterly GTM planning.

---

## 6. Layout Architecture & Screen Flow Blueprint

### Main Shell Structure

* **Top Utility Bar (`52px`):** App title, active workspace switcher, ICP/Date preset selector, Theme Toggle (`Light` / `Dark` / `System`), and `Ingest Deals` button.
* **Left Navigation Rail (`220px` collapsible to `64px`):** `Overview Matrix`, `Ingest & Stream`, `Audit Queue`, `Taxonomy & Rules`, `Export Brief`.
* **Primary Canvas:** KPI strip -> Resonance Delta Matrix (or Recharts views in Tier 3) -> Inline bias/coverage rail.
* **Right Contextual Drawer (`440px` overlay/docked):** Deal evidence, Claim-vs-Reality Diff Card, and inline attribution override controls.

### Primary Workflow Walkthrough

1. **Filter & Frame:** Analyst selects `Mid-Market`, `FinTech`, and `Technical Evaluator` in the top bar; KPIs and Resonance Delta Matrix recalculate deterministically.
2. **Spot Anomalies:** A pillar shows high mention share in losses and a `Contradiction Flag` badge in the Guardrail Rail.
3. **Verify Receipts:** Clicking the row opens the Evidence Drawer, comparing the CRM note against the buyer transcript side by side.
4. **Adjudicate & Export:** Analyst approves or re-tags the attribution in the Audit Queue (persisting to Supabase in Tier 3) and exports a cited GTM summary.

---

## 7. Design Rule (Non-Negotiable)

* **Do NOT use default Shadcn styles, default rounded-lg/rounded-xl SaaS cards, or generic indigo/violet AI gradients.**
* Strictly enforce the **Evidence Audit Desk** tokens above: `2px–6px` radii, `1px` hairline borders, zero ambient drop shadows, tabular monospace metrics, and WCAG-checked Light/Dark contrast across all custom and Recharts components.