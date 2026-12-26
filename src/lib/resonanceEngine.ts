import type {
  DealRecord,
  FilterState,
  MessagingPillar,
  PillarMetrics,
  ResonanceResult,
  SignalAttribution,
} from '../types/domain';

export const DEFAULT_REFERENCE_DATE = new Date('2026-12-26T00:00:00Z');

export function isDateInPreset(
  closeDate: string,
  preset: FilterState['datePreset'],
  referenceDate: Date = DEFAULT_REFERENCE_DATE
): boolean {
  if (preset === 'all') return true;
  const parsed = new Date(`${closeDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return true;
  if (preset === 'q4') {
    return closeDate >= '2026-10-01' && closeDate <= '2026-12-31';
  }
  const diffDays = (referenceDate.getTime() - parsed.getTime()) / (1000 * 60 * 60 * 24);
  if (preset === 'last_90') return diffDays <= 90 && diffDays >= 0;
  if (preset === 'last_180') return diffDays <= 180 && diffDays >= 0;
  return true;
}

export function filterDeals(
  deals: DealRecord[],
  attributions: SignalAttribution[],
  filters: FilterState
): DealRecord[] {
  const query = filters.searchQuery.trim().toLowerCase();
  const contradictionDealIds = new Set(
    attributions
      .filter((a) => a.contradictionFlag && a.auditStatus !== 'dismissed')
      .map((a) => a.dealId)
  );

  return deals.filter((deal) => {
    if (filters.industries.length > 0 && !filters.industries.includes(deal.industry)) {
      return false;
    }
    if (filters.segments.length > 0 && !filters.segments.includes(deal.segment)) {
      return false;
    }
    if (filters.outcomes.length > 0 && !filters.outcomes.includes(deal.outcome)) {
      return false;
    }
    if (filters.personas.length > 0 && !filters.personas.includes(deal.personaRole)) {
      return false;
    }
    if (filters.competitors.length > 0 && !filters.competitors.includes(deal.competitor)) {
      return false;
    }
    if (!isDateInPreset(deal.closeDate, filters.datePreset)) {
      return false;
    }
    if (filters.contradictionsOnly && !contradictionDealIds.has(deal.id)) {
      return false;
    }
    if (query.length > 0) {
      const haystack = [
        deal.id,
        deal.accountName,
        deal.industry,
        deal.segment,
        deal.competitor,
        deal.personaRole,
        deal.repName,
        deal.crmLossReason ?? '',
        deal.crmNote,
        deal.interviewExcerpt ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

/**
 * Pure deterministic analytics engine.
 * Never delegates win-rate, mention-share, lift, or delta math to an LLM.
 */
export function computeResonance(
  deals: DealRecord[],
  pillars: MessagingPillar[],
  attributions: SignalAttribution[],
  filters: FilterState
): ResonanceResult {
  const filteredDeals = filterDeals(deals, attributions, filters);
  const dealById = new Map<string, DealRecord>();
  for (const deal of filteredDeals) {
    dealById.set(deal.id, deal);
  }

  const filteredCount = filteredDeals.length;
  const wonDeals = filteredDeals.filter((d) => d.outcome === 'won');
  const lostDeals = filteredDeals.filter((d) => d.outcome === 'lost');
  const wonCount = wonDeals.length;
  const lostCount = lostDeals.length;

  const baselineWinRate = filteredCount > 0 ? wonCount / filteredCount : 0;
  const totalPipelineAcv = filteredDeals.reduce((sum, d) => sum + d.acv, 0);
  const avgAcv = filteredCount > 0 ? totalPipelineAcv / filteredCount : 0;

  const hasInterview = (d: DealRecord): boolean =>
    Boolean(d.interviewExcerpt && d.interviewExcerpt.trim().length > 0);

  const interviewCount = filteredDeals.filter(hasInterview).length;
  const wonInterviewCount = wonDeals.filter(hasInterview).length;
  const lostInterviewCount = lostDeals.filter(hasInterview).length;

  const interviewCoveragePct =
    filteredCount > 0 ? (interviewCount / filteredCount) * 100 : 0;
  const wonInterviewCoveragePct =
    wonCount > 0 ? (wonInterviewCount / wonCount) * 100 : 0;
  const lostInterviewCoveragePct =
    lostCount > 0 ? (lostInterviewCount / lostCount) * 100 : 0;

  const survivorshipBiasWarning =
    lostCount > 0 && lostInterviewCoveragePct < filters.survivorshipBiasThreshold;

  // Group non-dismissed attributions belonging to the filtered deals
  const activeAttributions = attributions.filter(
    (a) => dealById.has(a.dealId) && a.auditStatus !== 'dismissed'
  );

  const pillarRows: PillarMetrics[] = pillars.map((pillar) => {
    const matching = activeAttributions.filter((a) => a.pillarId === pillar.id);
    const dealIdSet = new Set<string>();
    const wonDealSet = new Set<string>();
    const lostDealSet = new Set<string>();
    const contradictionSet = new Set<string>();

    let dealBreakerCount = 0;
    let objectionCount = 0;
    let reinforcedWinCount = 0;

    for (const attr of matching) {
      const deal = dealById.get(attr.dealId);
      if (!deal) continue;
      dealIdSet.add(deal.id);
      if (deal.outcome === 'won') wonDealSet.add(deal.id);
      if (deal.outcome === 'lost') lostDealSet.add(deal.id);
      if (attr.contradictionFlag) contradictionSet.add(deal.id);
      if (attr.polarity === 'deal_breaker') dealBreakerCount += 1;
      if (attr.polarity === 'objection') objectionCount += 1;
      if (attr.polarity === 'reinforced_win') reinforcedWinCount += 1;
    }

    const wonMentions = wonDealSet.size;
    const lostMentions = lostDealSet.size;
    const totalDealsWithPillar = dealIdSet.size;

    const wonMentionShare = wonCount > 0 ? wonMentions / wonCount : 0;
    const lostMentionShare = lostCount > 0 ? lostMentions / lostCount : 0;
    const resonanceDeltaPp = (wonMentionShare - lostMentionShare) * 100;
    const weightedDeltaPp = resonanceDeltaPp * pillar.weight;

    const winRateWithPillar =
      totalDealsWithPillar > 0 ? wonMentions / totalDealsWithPillar : 0;
    const winRateLiftPp =
      totalDealsWithPillar > 0
        ? (winRateWithPillar - baselineWinRate) * 100
        : 0;

    const isLowSample =
      totalDealsWithPillar > 0 &&
      totalDealsWithPillar < filters.minSampleWarningThreshold;

    const sampleWarning =
      totalDealsWithPillar === 0
        ? 'Insufficient deals in slice'
        : isLowSample
          ? `Low sample (n=${totalDealsWithPillar} < ${filters.minSampleWarningThreshold})`
          : null;

    return {
      pillarId: pillar.id,
      name: pillar.name,
      description: pillar.description,
      targetPersona: pillar.targetPersona,
      weight: pillar.weight,
      wonMentions,
      lostMentions,
      totalDealsWithPillar,
      wonMentionShare,
      lostMentionShare,
      resonanceDeltaPp,
      weightedDeltaPp,
      winRateWithPillar,
      winRateLiftPp,
      dealBreakerCount,
      objectionCount,
      reinforcedWinCount,
      contradictionCount: contradictionSet.size,
      isLowSample,
      sampleWarning,
      dealIds: Array.from(dealIdSet),
    };
  });

  // Sort by weighted resonance delta descending for consistent executive reading
  pillarRows.sort((a, b) => b.weightedDeltaPp - a.weightedDeltaPp);

  const populatedPillars = pillarRows.filter((p) => p.totalDealsWithPillar > 0);
  const topWinningPillar =
    populatedPillars.length > 0 ? (populatedPillars[0] ?? null) : null;
  const topLossDriver =
    populatedPillars.length > 0
      ? [...populatedPillars].sort((a, b) => a.weightedDeltaPp - b.weightedDeltaPp)[0] ??
        null
      : null;

  const lowSamplePillarCount = pillarRows.filter((p) => p.isLowSample).length;

  const pendingAuditCount = attributions.filter(
    (a) =>
      a.auditStatus === 'pending' &&
      (a.confidence < 0.72 || a.contradictionFlag || a.pillarId === 'unmapped_claim')
  ).length;

  const contradictionDealCount = new Set(
    activeAttributions.filter((a) => a.contradictionFlag).map((a) => a.dealId)
  ).size;

  return {
    filteredDeals,
    pillarRows,
    summary: {
      filteredCount,
      wonCount,
      lostCount,
      baselineWinRate,
      avgAcv,
      totalPipelineAcv,
      interviewCoveragePct,
      wonInterviewCoveragePct,
      lostInterviewCoveragePct,
      survivorshipBiasWarning,
      lowSamplePillarCount,
      pendingAuditCount,
      contradictionDealCount,
      topWinningPillar,
      topLossDriver,
    },
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPct(ratio: number, decimals = 1): string {
  return `${(ratio * 100).toFixed(decimals)}%`;
}

export function formatSignedPp(pp: number, decimals = 1): string {
  const rounded = Number(pp.toFixed(decimals));
  const prefix = rounded > 0 ? '+' : '';
  return `${prefix}${rounded.toFixed(decimals)} pp`;
}

