import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Copy,
  Database,
  DollarSign,
  Sparkles,
  Users,
} from 'lucide-react';
import { PROMPT_SEQUENCE } from '../../data/aboutPrompts';

type SlideId =
  | 'problem'
  | 'domain'
  | 'architecture'
  | 'stakeholders'
  | 'valuation'
  | 'resume'
  | 'prompts'
  | 'enhancements';

interface SlideMeta {
  id: SlideId;
  tabLabel: string;
  title: string;
  subtitle: string;
  icon: typeof Compass;
}

const SLIDES: SlideMeta[] = [
  {
    id: 'problem',
    tabLabel: '1. Problem & Core Concept',
    title: 'The Business Problem: Closing the Messaging-to-Outcome Gap',
    subtitle:
      'Why B2B revenue teams lose pipeline by relying on anecdotes instead of audited deal evidence.',
    icon: Compass,
  },
  {
    id: 'domain',
    tabLabel: '2. Required Domain Knowledge',
    title: 'Required B2B Revenue & Analytics Domain Knowledge',
    subtitle:
      'Core concepts, taxonomy rules, and deterministic formulas every builder must master before writing code.',
    icon: Award,
  },
  {
    id: 'architecture',
    tabLabel: '3. Data Flow & Architecture',
    title: 'High-Level Data Flow & Hybrid Architecture',
    subtitle:
      'Separating schema-constrained LLM extraction from deterministic TypeScript/SQL math.',
    icon: Database,
  },
  {
    id: 'stakeholders',
    tabLabel: '4. Stakeholders & Personas',
    title: 'Stakeholders, Users & Practical Workflows',
    subtitle:
      'Who uses the Evidence Audit Desk across the GTM organization and the decisions each role unlocks.',
    icon: Users,
  },
  {
    id: 'valuation',
    tabLabel: '5. Commercial Valuations',
    title: 'External Consulting Cost, Team & Timeline Estimates',
    subtitle:
      'Realistic agency pricing to design, build, test, and deploy each tier of this application.',
    icon: DollarSign,
  },
  {
    id: 'resume',
    tabLabel: '6. College & Resume Strategy',
    title: 'How This Differentiates Your College App or Resume',
    subtitle:
      'Turning an enterprise revenue-intelligence prototype into standout proof of domain fluency.',
    icon: Briefcase,
  },
  {
    id: 'prompts',
    tabLabel: '7. AI Vibe-Coding Prompts',
    title: 'AI Vibe-Coding Prompt Runway',
    subtitle:
      'The complete 3-tier prompt sequence from prompts.md. Expand any step and copy verbatim to rebuild or extend this app.',
    icon: Code2,
  },
  {
    id: 'enhancements',
    tabLabel: '8. Further Enhancements',
    title: 'High-Leverage Enhancements & Production Roadmap',
    subtitle:
      'Next-stage capabilities that elevate this workspace from local prototype to enterprise revenue platform.',
    icon: Sparkles,
  },
];

interface DomainConcept {
  term: string;
  category: 'GTM' | 'Metric' | 'Bias';
  definition: string;
  example: string;
}

const DOMAIN_CONCEPTS: DomainConcept[] = [
  {
    term: 'ICP & Firmographics',
    category: 'GTM',
    definition:
      'Ideal Customer Profile slices defined by industry vertical, company size segment (Enterprise, Mid-Market, SMB), ACV tier, and primary competitor.',
    example: 'Mid-Market FinTech deals competing against VeloStack.',
  },
  {
    term: 'Buying Committee Persona',
    category: 'GTM',
    definition:
      'Enterprise deals involve multiple decision roles—Economic Buyer, Champion, Technical Evaluator, and Procurement—each reacting differently to claims.',
    example: 'CFO approves TCO payback while CISO vetoes missing SOC2.',
  },
  {
    term: 'Canonical Messaging Pillar',
    category: 'GTM',
    definition:
      'Mutually exclusive value propositions normalized before analysis so prompts and charts do not drift on terminology.',
    example: 'Speed-to-Value, Compliance & Governance, TCO & ROI, Integration Depth, Security Proof, Switching Ease.',
  },
  {
    term: 'Outcome Polarity',
    category: 'GTM',
    definition:
      'Classifies how a claim influenced the deal outcome: reinforced_win, neutral, objection, or deal_breaker.',
    example: 'Missing HIPAA encryption key rotation is a deal_breaker, not a neutral mention.',
  },
  {
    term: 'Mention Share',
    category: 'Metric',
    definition:
      'Percentage of Won deals (or Lost deals) citing a messaging pillar. Measures claim frequency separately from win impact.',
    example: 'Won Mention Share = Won Deals Mentioning Pillar / Total Won Deals.',
  },
  {
    term: 'Resonance Delta (pp)',
    category: 'Metric',
    definition:
      'Won Mention Share minus Lost Mention Share in percentage points. Positive values signal winning proof; negative values expose loss drivers.',
    example: '+22.4 pp indicates a pillar appears far more often in closed-won deals.',
  },
  {
    term: 'Win-Rate Lift vs. Baseline',
    category: 'Metric',
    definition:
      'Difference between the win rate of deals citing a pillar and the overall baseline win rate in the active ICP filter slice.',
    example: '62% win rate with Security Proof vs. 50% baseline = +12.0 pp lift.',
  },
  {
    term: 'Survivorship & Recency Bias',
    category: 'Bias',
    definition:
      'Closed-won deals over-index on champion interviews while closed-lost deals often lack candid feedback. Guardrails warn when lost coverage falls below 30%.',
    example: 'Red caution badge appears when closed-lost interview coverage is under threshold.',
  },
  {
    term: 'Contradiction Flag (Price Excuse)',
    category: 'Bias',
    definition:
      'Triggered when a CRM note blames "price" for a loss, while the buyer interview transcript reveals a security, integration, or migration blocker.',
    example: 'DL-1002 logs Price in CRM, but buyer interview cites missing SOC2 Type II bridge letter.',
  },
];

const RESUME_BULLETS = [
  'Built the ICP Win Loss & Messaging Resonance Analyzer, a deterministic React/TypeScript revenue-intelligence workspace tracking 54+ B2B deals across 6 canonical value pillars.',
  'Designed a Claim-vs-Reality Diff workflow and statistical guardrail engine (n < 8 low-sample flags, survivorship-bias warnings, and CRM-vs-interview contradiction triage) to eliminate anecdote-driven GTM decisions.',
  'Architected a hybrid extraction pattern that separates schema-constrained LLM quote grounding from deterministic TypeScript aggregation math (Resonance Delta, Mention Share, Win-Rate Lift).',
];

const CONSULTING_TIERS = [
  {
    id: 'mvp1',
    label: 'Tier 1: MVP 1 (Local Audit Desk)',
    costRange: '$18,000 – $32,000',
    timeline: '3 – 4 weeks',
    team: '1 Product Designer (0.5 FTE), 1 Senior Frontend Engineer',
    deliverables: [
      'Domain ontology & synthetic fixture dataset (50+ realistic deals)',
      'Flat-ledger Light/Dark design system & WCAG contrast verification',
      'Deterministic Resonance Delta engine + unit tests',
      '5 interactive views (Matrix, Ingest, Audit Queue, Taxonomy, Export Brief)',
    ],
    studentCost: '$0 tooling (static host / GitHub Pages)',
  },
  {
    id: 'mvp2',
    label: 'Tier 2: Server-Side LLM & Streaming',
    costRange: '$45,000 – $75,000',
    timeline: '6 – 8 weeks',
    team: '1 Designer, 1 Frontend Eng, 1 Backend/AI Engineer, 0.25 QA',
    deliverables: [
      'Provider-agnostic Gemini/OpenAI structured extraction routes',
      'Verbatim substring quote verification & contradiction detection',
      'NDJSON/SSE streaming batch upload with concurrency limits & retries',
      'Loading skeletons, rate limiting, and secret management',
    ],
    studentCost: '$5 – $40/mo LLM API usage + free-tier serverless',
  },
  {
    id: 'tier3',
    label: 'Tier 3: Enterprise Multi-Tenant Scale',
    costRange: '$110,000 – $195,000+',
    timeline: '12 – 16 weeks',
    team: 'PM, UX Designer, 2 Full-Stack Eng, Data/Security Eng, QA',
    deliverables: [
      'Multi-tenant Supabase/Postgres with RLS & immutable audit logs',
      'SSO/SAML auth, middleware route guards & RBAC (viewer/analyst/admin)',
      'Recharts executive analytics suite & CRM/Gong/Slack connectors',
      'Security review, observability, CI/CD, and SOC2 readiness docs',
    ],
    studentCost: '$25 – $100/mo managed DB + hosting (scales with usage)',
  },
] as const;

export function AboutView() {
  const [activeSlideId, setActiveSlideId] = useState<SlideId>('problem');
  const [conceptFilter, setConceptFilter] = useState<'ALL' | 'GTM' | 'Metric' | 'Bias'>('ALL');
  const [selectedValuationId, setSelectedValuationId] = useState<'mvp1' | 'mvp2' | 'tier3'>('mvp1');
  const [promptTierFilter, setPromptTierFilter] = useState<'ALL' | 'Tier 1' | 'Tier 2' | 'Tier 3'>('ALL');
  const [expandedPromptId, setExpandedPromptId] = useState<string | null>('1.1');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeIndex = SLIDES.findIndex((s) => s.id === activeSlideId);
  const activeSlide = SLIDES[activeIndex] ?? SLIDES[0]!;
  const ActiveIcon = activeSlide.icon;

  const filteredConcepts = useMemo(
    () =>
      conceptFilter === 'ALL'
        ? DOMAIN_CONCEPTS
        : DOMAIN_CONCEPTS.filter((c) => c.category === conceptFilter),
    [conceptFilter]
  );

  const filteredPrompts = useMemo(
    () =>
      promptTierFilter === 'ALL'
        ? PROMPT_SEQUENCE
        : PROMPT_SEQUENCE.filter((p) => p.tier === promptTierFilter),
    [promptTierFilter]
  );

  const activeValuation =
    CONSULTING_TIERS.find((t) => t.id === selectedValuationId) ?? CONSULTING_TIERS[0];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const goPrev = () => {
    if (activeIndex > 0) {
      const prev = SLIDES[activeIndex - 1];
      if (prev) setActiveSlideId(prev.id);
    }
  };

  const goNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      const next = SLIDES[activeIndex + 1];
      if (next) setActiveSlideId(next.id);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="canvas-header">
        <div>
          <h1 className="text-h1">About &amp; Learning Guide</h1>
          <p className="text-caption" style={{ margin: '4px 0 0' }}>
            Complete domain primer, architecture blueprint, commercial valuation, resume playbook, and verbatim prompt runway.
          </p>
        </div>
        <span className="badge badge-neutral">
          Slide {activeIndex + 1} of {SLIDES.length}
        </span>
      </div>

      <div className="about-layout">
        {/* Left Slides Tab Rail */}
        <nav className="about-tabs" aria-label="About page slides">
          {SLIDES.map((slide) => {
            const Icon = slide.icon;
            const isActive = slide.id === activeSlideId;
            return (
              <button
                key={slide.id}
                type="button"
                className={`about-tab ${isActive ? 'active' : ''}`}
                onClick={() => setActiveSlideId(slide.id)}
                aria-current={isActive ? 'step' : undefined}
              >
                <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{slide.tabLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Slide Stage */}
        <section className="about-stage" aria-live="polite">
          <div className="about-stage-header">
            <div>
              <div className="about-stage-title">
                <ActiveIcon size={18} style={{ color: 'var(--brand-primary)' }} />
                <h2 className="text-h2" style={{ fontSize: 18 }}>
                  {activeSlide.title}
                </h2>
              </div>
              <p className="text-caption" style={{ margin: '6px 0 0', fontSize: 13 }}>
                {activeSlide.subtitle}
              </p>
            </div>
            <span className="text-micro-mono" style={{ color: 'var(--text-muted)' }}>
              {activeIndex + 1} / {SLIDES.length}
            </span>
          </div>

          <div className="about-stage-body">
            {/* SLIDE 1: PROBLEM & CORE CONCEPT */}
            {activeSlideId === 'problem' && (
              <>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  Enterprise B2B sales and marketing teams spend six- to seven-figure budgets on campaigns, pitch decks, and battlecards anchored to executive anecdotes and the loudest recent sales call—rather than verified deal outcomes. This creates an expensive <strong>messaging-to-outcome blind spot</strong>.
                </p>

                <div>
                  <div className="text-caption" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    The Problem Flow
                  </div>
                  <div className="flow-strip">
                    <div className="flow-node caution">
                      <strong style={{ fontSize: 13 }}>Unquantified Claim Drift</strong>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        Marketing pitches &ldquo;AI speed&rdquo; while buyers buy risk reduction &amp; ERP fit
                      </span>
                    </div>
                    <ArrowRight size={16} className="flow-arrow" style={{ color: 'var(--text-muted)' }} />
                    <div className="flow-node info">
                      <strong style={{ fontSize: 13 }}>Lost Post-Mortem Signal</strong>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        CRM notes blame &ldquo;price&rdquo; while transcripts hide SOC2 &amp; integration blockers
                      </span>
                    </div>
                    <ArrowRight size={16} className="flow-arrow" style={{ color: 'var(--text-muted)' }} />
                    <div className="flow-node loss">
                      <strong style={{ fontSize: 13 }}>Forecast &amp; CAC Drag</strong>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        Reps recycle weak positioning, stalling pipeline &amp; inflating payback period
                      </span>
                    </div>
                  </div>
                </div>

                <div className="about-card-grid">
                  <div className="about-card highlight">
                    <h3 className="text-h3">The Solution: Evidence Audit Desk</h3>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                      Separates <strong>frequency</strong> (how often reps mention a pillar) from <strong>resonance</strong> (whether deals mentioning it actually win at higher rates). Every headline metric links straight to deal IDs, sample counts (<span className="mono">n</span>), and verbatim CRM vs. interview quotes.
                    </p>
                  </div>
                  <div className="about-card">
                    <h3 className="text-h3">Why Deterministic Math Matters</h3>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                      An LLM should never calculate win rates or lift percentages from raw text. LLMs tag pillars and extract quotes; deterministic TypeScript/SQL engines compute <strong>Resonance Delta</strong> and <strong>Win-Rate Lift</strong> so a skeptical CRO can audit every number in 30 seconds.
                    </p>
                  </div>
                </div>

                <div className="callout-ledger">
                  <strong style={{ fontSize: 13 }}>Key Insight:</strong>{' '}
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    Even with 54 realistic synthetic deals in MVP 1, try filtering <strong>FinTech → Mid-Market → Contradictions Only</strong> in the Overview Matrix to see how &ldquo;price losses&rdquo; frequently mask missing SOC2 documentation or webhook reliability issues.
                  </span>
                </div>
              </>
            )}

            {/* SLIDE 2: DOMAIN KNOWLEDGE */}
            {activeSlideId === 'domain' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                    Filter the core B2B revenue-intelligence concepts you should understand to build, critique, and defend this system:
                  </p>
                  <div className="segmented" role="group" aria-label="Filter domain concepts">
                    {(['ALL', 'GTM', 'Metric', 'Bias'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`segmented-btn ${conceptFilter === cat ? 'active' : ''}`}
                        onClick={() => setConceptFilter(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="about-card-grid">
                  {filteredConcepts.map((c) => (
                    <div key={c.term} className="about-card">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <strong style={{ fontSize: 13 }}>{c.term}</strong>
                        <span
                          className={`badge ${
                            c.category === 'Metric'
                              ? 'badge-win'
                              : c.category === 'Bias'
                                ? 'badge-caution'
                                : 'badge-info'
                          }`}
                        >
                          {c.category}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {c.definition}
                      </p>
                      <div
                        style={{
                          marginTop: 2,
                          padding: '6px 8px',
                          borderRadius: 'var(--radius-tag)',
                          border: '1px solid var(--border-hairline)',
                          backgroundColor: 'var(--bg-surface)',
                          fontSize: 12,
                          color: 'var(--text-muted)',
                        }}
                      >
                        <strong style={{ color: 'var(--text-secondary)' }}>Example:</strong> {c.example}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="callout-ledger">
                  <div className="text-micro-mono" style={{ color: 'var(--text-primary)', marginBottom: 4 }}>
                    CORE FORMULAS (src/lib/resonanceEngine.ts)
                  </div>
                  <div className="text-micro-mono" style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                    Baseline Win Rate = wonCount / filteredCount<br />
                    Resonance Delta (pp) = (wonMentionShare − lostMentionShare) × 100<br />
                    Win-Rate Lift (pp) = (winRateWithPillar − baselineWinRate) × 100<br />
                    Low-Sample Guardrail = totalDealsWithPillar &lt; threshold (default n &lt; 8)
                  </div>
                </div>
              </>
            )}

            {/* SLIDE 3: DATA FLOW & ARCHITECTURE */}
            {activeSlideId === 'architecture' && (
              <>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                  The application uses a <strong>Hybrid Deterministic + LLM Extraction Pipeline with Grounded Analytics</strong>. Each stage isolates probabilistic AI text work from exact financial/statistical reporting:
                </p>

                <div className="arch-pipeline">
                  {[
                    {
                      step: '01 · Ingest',
                      title: 'CRM & Transcripts',
                      desc: 'Normalize DealRecord rows (Salesforce, HubSpot, Gong, Clozd, CSV/JSON).',
                      badge: 'Local / Batch',
                    },
                    {
                      step: '02 · Tag & Ground',
                      title: 'Signal Extraction',
                      desc: 'Map notes to 6 pillars, polarity, confidence, and verbatim quotes (local rules in MVP 1; Gemini/OpenAI in Tier 2).',
                      badge: 'Schema JSON',
                    },
                    {
                      step: '03 · Compute',
                      title: 'Resonance Engine',
                      desc: 'Pure TypeScript/SQL math computes deltas, lift, coverage %, and n < 8 flags.',
                      badge: 'Deterministic',
                    },
                    {
                      step: '04 · Audit',
                      title: 'Human Triage',
                      desc: 'Review contradictions, unmapped claims, and confidence < 0.72 in the Audit Queue.',
                      badge: 'Diff Card',
                    },
                    {
                      step: '05 · Act',
                      title: 'Brief & Storage',
                      desc: 'Export cited Markdown/JSON briefs. Persist via localStorage (T1) or Supabase RLS (T3).',
                      badge: 'Auditable',
                    },
                  ].map((stage) => (
                    <div key={stage.step} className="arch-step">
                      <span className="text-micro-mono" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
                        {stage.step}
                      </span>
                      <strong style={{ fontSize: 13 }}>{stage.title}</strong>
                      <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
                        {stage.desc}
                      </p>
                      <span className="badge badge-neutral" style={{ marginTop: 'auto', width: 'fit-content' }}>
                        {stage.badge}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="table-scroll" style={{ border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-ctrl)' }}>
                  <table className="ledger-table">
                    <thead>
                      <tr>
                        <th>Layer</th>
                        <th>Tier 1 (MVP 1 — Current)</th>
                        <th>Tier 2 (LLM &amp; Streams)</th>
                        <th>Tier 3 (Enterprise Scale)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ cursor: 'default' }}>
                        <td style={{ fontWeight: 600 }}>Data Storage</td>
                        <td>In-memory + <span className="mono">localStorage</span> (54 synthetic deals)</td>
                        <td>Transient server batch processing</td>
                        <td>Supabase / Postgres with RLS &amp; audit logs</td>
                      </tr>
                      <tr style={{ cursor: 'default' }}>
                        <td style={{ fontWeight: 600 }}>Extraction</td>
                        <td>Deterministic rule-based preview</td>
                        <td>Gemini / OpenAI strict JSON schema</td>
                        <td>Scheduled Gong/CRM incremental pipelines</td>
                      </tr>
                      <tr style={{ cursor: 'default' }}>
                        <td style={{ fontWeight: 600 }}>Analytics Math</td>
                        <td><span className="mono">src/lib/resonanceEngine.ts</span></td>
                        <td>Same pure engine (server-verified)</td>
                        <td>Indexed SQL views + Recharts suite</td>
                      </tr>
                      <tr style={{ cursor: 'default' }}>
                        <td style={{ fontWeight: 600 }}>Security</td>
                        <td>Zero secrets, zero external calls</td>
                        <td><span className="mono">.env.local</span> server keys only</td>
                        <td>SSO/RBAC (<span className="mono">viewer/analyst/admin</span>)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="about-card-grid">
                  <div className="about-card">
                    <div className="text-micro-mono" style={{ color: 'var(--text-primary)' }}>
                      Core Entities (src/types/domain.ts)
                    </div>
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      <span className="mono">DealRecord</span> (1) → <span className="mono">SignalAttribution</span> (many) → <span className="mono">MessagingPillar</span> (6 canonical or <span className="mono">unmapped_claim</span>). Every attribution stores <span className="mono">contradictionFlag</span>, <span className="mono">confidence</span>, and <span className="mono">auditStatus</span>.
                    </p>
                  </div>
                  <div className="about-card">
                    <div className="text-micro-mono" style={{ color: 'var(--text-primary)' }}>
                      Production Data Sources
                    </div>
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      Salesforce/HubSpot opportunity notes, Gong/Chorus call summaries, Clozd/UserEvidence interviews, and public G2/Capterra/10-K proxies for validation without PII exposure.
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* SLIDE 4: STAKEHOLDERS & PERSONAS */}
            {activeSlideId === 'stakeholders' && (
              <>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                  Each GTM stakeholder enters the Evidence Audit Desk with a different commercial question—and leaves with a cited action rather than a vague slide deck:
                </p>

                <div className="about-card-grid">
                  {[
                    {
                      role: 'VP of Marketing / Product Marketing',
                      tag: 'Positioning Owner',
                      question: 'Which value propositions actually win Enterprise FinTech deals—and which claims backfire?',
                      how: 'Filters Overview Matrix by Industry & Segment, compares Resonance Delta, and rewrites above-the-fold messaging using verified winning quotes.',
                    },
                    {
                      role: 'CRO / VP of Sales',
                      tag: 'Pipeline Accountability',
                      question: 'Are we genuinely losing on price, or are reps logging "price" to hide missing security/product proof?',
                      how: 'Clicks the Contradictions guardrail button to inspect side-by-side Claim-vs-Reality Diff Cards before approving Q4 discount playbooks.',
                    },
                    {
                      role: 'Revenue Operations (RevOps)',
                      tag: 'System & Data Owner',
                      question: 'Do we have enough closed-lost interview coverage to trust this quarter’s win/loss readout?',
                      how: 'Monitors the Guardrail Rail, manages pillar definitions in Taxonomy & Rules, ingests new deal batches, and exports cited GTM briefs.',
                    },
                    {
                      role: 'Solutions Engineering & InfoSec',
                      tag: 'Technical Readiness',
                      question: 'Which missing connectors, SOC2 letters, or webhook limits trigger late-stage vetoes?',
                      how: 'Filters by Technical Evaluator persona and searches "SOC2", "SAP", or "NetSuite" to prioritize roadmap proof points and pre-pilot packets.',
                    },
                    {
                      role: 'Competitive Intelligence Analyst',
                      tag: 'Audit Reviewer',
                      question: 'Where do we beat VeloStack vs. NexaCore vs. In-House builds?',
                      how: 'Uses the Competitor filter, adjudicates flagged items in the Audit Queue (Approve / Re-tag / Dismiss), and builds quarterly battlecards.',
                    },
                    {
                      role: 'Procurement / Deal Desk',
                      tag: 'Commercial Packaging',
                      question: 'Where does licensing unpredictability or switching friction stall late-stage negotiation?',
                      how: 'Inspects TCO & ROI and Switching Ease pillar receipts to design parallel-run migration guarantees instead of blanket discounting.',
                    },
                  ].map((p) => (
                    <div key={p.role} className="about-card highlight">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 13 }}>{p.role}</strong>
                        <span className="badge badge-neutral">{p.tag}</span>
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-primary)', fontStyle: 'italic' }}>
                        “{p.question}”
                      </div>
                      <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
                        <strong>How they use it:</strong> {p.how}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* SLIDE 5: COMMERCIAL VALUATIONS */}
            {activeSlideId === 'valuation' && (
              <>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                  Estimated market cost if an enterprise hired an external product design &amp; software consulting firm to scope, design, engineer, test, and deploy this platform:
                </p>

                <div className="segmented" role="group" aria-label="Select consulting tier estimate">
                  {CONSULTING_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      className={`segmented-btn ${selectedValuationId === tier.id ? 'active' : ''}`}
                      onClick={() => setSelectedValuationId(tier.id)}
                      style={{ height: 30, padding: '0 12px' }}
                    >
                      {tier.id === 'mvp1' ? 'Tier 1: MVP 1' : tier.id === 'mvp2' ? 'Tier 2: AI + Stream' : 'Tier 3: Enterprise'}
                    </button>
                  ))}
                </div>

                <div className="panel" style={{ padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
                    <div>
                      <div className="text-caption mono">EXTERNAL CONSULTING ESTIMATE</div>
                      <h3 className="text-h2" style={{ marginTop: 2 }}>{activeValuation.label}</h3>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="text-hero" style={{ fontSize: 24, color: 'var(--brand-primary)' }}>
                        {activeValuation.costRange}
                      </div>
                      <div className="text-caption mono">{activeValuation.timeline}</div>
                    </div>
                  </div>

                  <div className="about-card-grid">
                    <div className="about-card">
                      <span className="text-caption">Typical Agency Team</span>
                      <strong style={{ fontSize: 13 }}>{activeValuation.team}</strong>
                      <span className="text-caption" style={{ marginTop: 6 }}>Student / Solo Builder Cost</span>
                      <strong style={{ fontSize: 13, color: 'var(--signal-win)' }}>
                        {activeValuation.studentCost}
                      </strong>
                    </div>
                    <div className="about-card">
                      <span className="text-caption">Key Deliverables Included</span>
                      <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {activeValuation.deliverables.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="callout-ledger">
                  <strong style={{ fontSize: 13 }}>Why this matters:</strong>{' '}
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    Full-cycle enterprise SaaS builds ($110k–$195k+) are expensive not because of UI syntax, but because of domain modeling, auditability, security controls, and rigorous QA. Building MVP 1 first lets teams validate GTM logic before spending on backend infrastructure.
                  </span>
                </div>
              </>
            )}

            {/* SLIDE 6: COLLEGE & RESUME STRATEGY */}
            {activeSlideId === 'resume' && (
              <>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                  Anyone can build a generic chatbot wrapper in a weekend. This project signals <strong>commercial fluency, statistical skepticism, and systems engineering discipline</strong>—rare traits on college applications and early-career resumes.
                </p>

                <div className="about-card-grid">
                  <div className="about-card highlight">
                    <h3 className="text-h3">What Admissions &amp; Hiring Managers Notice</h3>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <li><strong>Taxonomy before prompts:</strong> You framed a real B2B revenue ontology before writing AI calls.</li>
                      <li><strong>Deterministic math over vibes:</strong> You prevented LLM hallucination by isolating calculations inside unit-tested TypeScript.</li>
                      <li><strong>Bias awareness:</strong> You built guardrails for <span className="mono">n &lt; 8</span>, survivorship bias, and CRM contradictions.</li>
                      <li><strong>Executive UX polish:</strong> Strict custom design tokens (<span className="mono">design.md</span>), WCAG contrast, and Light/Dark support.</li>
                    </ul>
                  </div>

                  <div className="about-card">
                    <h3 className="text-h3">Best Target Tracks</h3>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <li><strong>Software / AI Engineering:</strong> Schema grounding, strict TS, Vitest, streaming SSE roadmap.</li>
                      <li><strong>Product Management:</strong> Closed-loop feedback systems, persona workflows, and actionable briefs.</li>
                      <li><strong>Business / RevOps / Consulting:</strong> Win/loss economics, CAC payback, pricing vs. product objections.</li>
                      <li><strong>College Essays &amp; CS/Econ Portfolios:</strong> Concrete case study connecting data ethics with business outcomes.</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <div className="text-caption" style={{ marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Copy-Ready Resume Bullets
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {RESUME_BULLETS.map((bullet, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '10px 12px',
                          border: '1px solid var(--border-hairline)',
                          borderRadius: 'var(--radius-ctrl)',
                          backgroundColor: 'var(--bg-canvas)',
                          fontSize: 12.5,
                        }}
                      >
                        <span>{bullet}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          aria-label={`Copy resume bullet ${idx + 1}`}
                          onClick={() => handleCopy(`bullet-${idx}`, bullet)}
                          style={{ flexShrink: 0 }}
                        >
                          {copiedId === `bullet-${idx}` ? (
                            <Check size={13} style={{ color: 'var(--signal-win)' }} />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* SLIDE 7: AI VIBE-CODING PROMPTS */}
            {activeSlideId === 'prompts' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                    Click any prompt block below to review the exact instructions from <span className="mono">instructions/prompts.md</span>. Use the copy icon to rebuild step by step:
                  </p>
                  <div className="segmented" role="group" aria-label="Filter prompts by tier">
                    {(['ALL', 'Tier 1', 'Tier 2', 'Tier 3'] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        className={`segmented-btn ${promptTierFilter === tier ? 'active' : ''}`}
                        onClick={() => setPromptTierFilter(tier)}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="prompt-list">
                  {filteredPrompts.map((item) => {
                    const isOpen = expandedPromptId === item.id;
                    const isCopied = copiedId === `prompt-${item.id}`;
                    return (
                      <div key={item.id} className="prompt-accordion">
                        <div className="prompt-accordion-head">
                          <button
                            type="button"
                            className="prompt-accordion-trigger"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setExpandedPromptId(isOpen ? null : item.id)
                            }
                          >
                            <span
                              className={`badge ${
                                item.tier === 'Tier 1'
                                  ? 'badge-info'
                                  : item.tier === 'Tier 2'
                                    ? 'badge-caution'
                                    : 'badge-win'
                              }`}
                            >
                              {item.id}
                            </span>
                            <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
                              {item.title}
                            </span>
                          </button>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => handleCopy(`prompt-${item.id}`, item.prompt)}
                              title={`Copy Prompt ${item.id}`}
                              aria-label={`Copy Prompt ${item.id}`}
                            >
                              {isCopied ? (
                                <>
                                  <Check size={12} style={{ color: 'var(--signal-win)' }} />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy size={12} />
                                  Copy
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              className="btn btn-icon btn-sm"
                              aria-label={isOpen ? 'Collapse prompt' : 'Expand prompt'}
                              onClick={() =>
                                setExpandedPromptId(isOpen ? null : item.id)
                              }
                            >
                              {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <pre className="prompt-code-block">{item.prompt}</pre>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* SLIDE 8: FURTHER ENHANCEMENTS */}
            {activeSlideId === 'enhancements' && (
              <>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
                  Once MVP 1 is validated locally, here are the highest-leverage enhancements to evolve this workspace into a full production GTM system:
                </p>

                <div className="about-card-grid">
                  {[
                    {
                      title: '1. Live CRM & Call-Intel Connectors',
                      phase: 'Tier 2–3',
                      desc: 'Sync Salesforce/HubSpot opportunity notes, Gong/Chorus transcripts, and Clozd interviews automatically on a scheduled webhook or cron pipeline.',
                    },
                    {
                      title: '2. Statistical Significance & Intervals',
                      phase: 'Tier 2',
                      desc: 'Upgrade n < 8 threshold checks with Wilson score confidence intervals and chi-square p-values so executives distinguish noise from real shifts.',
                    },
                    {
                      title: '3. Semantic Search / Transcript RAG',
                      phase: 'Tier 3',
                      desc: 'Vector-index excerpts so analysts can ask: "Show Mid-Market FinTech losses mentioning SOC2 or NetSuite webhooks" with deal-ID citations.',
                    },
                    {
                      title: '4. Recharts Executive Suite',
                      phase: 'Tier 3',
                      desc: 'Add Sample-Size vs. Win-Rate Lift scatter matrices, quarterly Resonance Delta trends, and click-to-filter competitor stacked bars.',
                    },
                    {
                      title: '5. Automated Slack & Battlecard Digests',
                      phase: 'Tier 3',
                      desc: 'Post weekly contradiction summaries and newly verified winning quotes directly to #product-marketing and #sales-enablement channels.',
                    },
                    {
                      title: '6. Multi-Tenant RBAC & Immutable Audit Log',
                      phase: 'Tier 3',
                      desc: 'Persist every taxonomy edit, pillar re-tag, and quote override in Postgres with user attribution and workspace-scoped RLS policies.',
                    },
                  ].map((item) => (
                    <div key={item.title} className="about-card">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <strong style={{ fontSize: 13 }}>{item.title}</strong>
                        <span className="badge badge-neutral">{item.phase}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="callout-ledger">
                  <strong style={{ fontSize: 13 }}>Ready to practice?</strong>{' '}
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    Jump back to <strong>Overview Matrix</strong> to test filtering, inspect a Claim-vs-Reality Diff Card, resolve an item in <strong>Audit Queue</strong>, or copy Prompt 1.1 from Slide 7 to build your own variant.
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="about-stage-footer">
            <button
              type="button"
              className="btn btn-sm"
              onClick={goPrev}
              disabled={activeIndex === 0}
            >
              <ArrowLeft size={13} />
              Previous Slide
            </button>

            <span className="text-micro-mono" style={{ color: 'var(--text-muted)' }}>
              {activeSlide.tabLabel}
            </span>

            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={goNext}
              disabled={activeIndex === SLIDES.length - 1}
            >
              Next Slide
              <ArrowRight size={13} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

