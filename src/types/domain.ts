export type Industry = 'FinTech' | 'Healthcare IT' | 'Manufacturing' | 'SaaS';
export type Segment = 'Enterprise' | 'Mid-Market' | 'SMB';
export type Outcome = 'won' | 'lost';
export type PersonaRole =
  | 'Economic Buyer'
  | 'Champion'
  | 'Technical Evaluator'
  | 'Procurement';
export type Competitor = 'VeloStack' | 'NexaCore' | 'LegacySuite' | 'In-House';
export type Polarity =
  | 'reinforced_win'
  | 'neutral'
  | 'objection'
  | 'deal_breaker';
export type AuditStatus = 'pending' | 'confirmed' | 'retagged' | 'dismissed';
export type AttributionSource = 'crm' | 'interview';
export type NavView =
  | 'overview'
  | 'ingest'
  | 'audit'
  | 'taxonomy'
  | 'export'
  | 'about';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface DealRecord {
  id: string;
  accountName: string;
  industry: Industry;
  segment: Segment;
  acv: number;
  outcome: Outcome;
  closeDate: string; // YYYY-MM-DD
  competitor: Competitor;
  personaRole: PersonaRole;
  stage: string;
  repName: string;
  crmLossReason?: string;
  crmNote: string;
  interviewExcerpt?: string;
  interviewDate?: string;
  interviewPersona?: PersonaRole;
}

export interface MessagingPillar {
  id: string;
  name: string;
  description: string;
  targetPersona: PersonaRole;
  weight: number; // Sandbox sensitivity multiplier (0.5 - 2.0)
  keywords: string[];
}

export interface SignalAttribution {
  id: string;
  dealId: string;
  pillarId: string; // matches MessagingPillar.id or 'unmapped_claim'
  polarity: Polarity;
  confidence: number; // 0..1
  quote: string;
  source: AttributionSource;
  contradictionFlag: boolean;
  contradictionSummary?: string;
  auditStatus: AuditStatus;
  auditNote?: string;
  auditedAt?: string;
}

export interface FilterState {
  industries: Industry[];
  segments: Segment[];
  outcomes: Outcome[];
  personas: PersonaRole[];
  competitors: Competitor[];
  searchQuery: string;
  datePreset: 'all' | 'q4' | 'last_90' | 'last_180';
  contradictionsOnly: boolean;
  lowSampleHighlight: boolean;
  minSampleWarningThreshold: number;
  survivorshipBiasThreshold: number; // percentage 0..100
}

export interface PillarMetrics {
  pillarId: string;
  name: string;
  description: string;
  targetPersona: PersonaRole;
  weight: number;
  wonMentions: number;
  lostMentions: number;
  totalDealsWithPillar: number;
  wonMentionShare: number; // 0..1
  lostMentionShare: number; // 0..1
  resonanceDeltaPp: number; // (wonShare - lostShare) * 100
  weightedDeltaPp: number; // resonanceDeltaPp * weight (sandbox preview)
  winRateWithPillar: number; // 0..1
  winRateLiftPp: number; // (winRateWithPillar - baselineWinRate) * 100
  dealBreakerCount: number;
  objectionCount: number;
  reinforcedWinCount: number;
  contradictionCount: number;
  isLowSample: boolean;
  sampleWarning: string | null;
  dealIds: string[];
}

export interface WorkspaceSummary {
  filteredCount: number;
  wonCount: number;
  lostCount: number;
  baselineWinRate: number; // 0..1
  avgAcv: number;
  totalPipelineAcv: number;
  interviewCoveragePct: number; // 0..100
  wonInterviewCoveragePct: number; // 0..100
  lostInterviewCoveragePct: number; // 0..100
  survivorshipBiasWarning: boolean;
  lowSamplePillarCount: number;
  pendingAuditCount: number;
  contradictionDealCount: number;
  topWinningPillar: PillarMetrics | null;
  topLossDriver: PillarMetrics | null;
}

export interface ResonanceResult {
  filteredDeals: DealRecord[];
  pillarRows: PillarMetrics[];
  summary: WorkspaceSummary;
}

export type DrawerContext =
  | { kind: 'deal'; dealId: string }
  | { kind: 'pillar'; pillarId: string }
  | null;

