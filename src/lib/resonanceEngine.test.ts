import { describe, expect, it } from 'vitest';
import { INITIAL_ATTRIBUTIONS, INITIAL_DEALS } from '../data/mockDeals';
import { INITIAL_PILLARS } from '../data/mockPillars';
import { computeResonance, formatSignedPp } from './resonanceEngine';
import type { FilterState } from '../types/domain';

const BASE_FILTERS: FilterState = {
  industries: [],
  segments: [],
  outcomes: [],
  personas: [],
  competitors: [],
  searchQuery: '',
  datePreset: 'all',
  contradictionsOnly: false,
  lowSampleHighlight: true,
  minSampleWarningThreshold: 8,
  survivorshipBiasThreshold: 30,
};

describe('resonanceEngine', () => {
  it('computes deterministic baseline metrics across all 54 seeded deals', () => {
    const res = computeResonance(
      INITIAL_DEALS,
      INITIAL_PILLARS,
      INITIAL_ATTRIBUTIONS,
      BASE_FILTERS
    );
    expect(res.summary.filteredCount).toBe(54);
    expect(res.summary.wonCount + res.summary.lostCount).toBe(54);
    expect(res.summary.baselineWinRate).toBeCloseTo(
      res.summary.wonCount / 54,
      6
    );
    expect(res.pillarRows).toHaveLength(6);
    expect(res.summary.contradictionDealCount).toBeGreaterThanOrEqual(5);
    expect(res.summary.pendingAuditCount).toBeGreaterThanOrEqual(5);
  });

  it('computes exact Resonance Delta and Win-Rate Lift for a controlled fixture', () => {
    const deals = INITIAL_DEALS.slice(0, 4); // DL-1001(won), 1002(lost), 1003(won), 1004(lost)
    const attrs = INITIAL_ATTRIBUTIONS.filter((a) =>
      deals.some((d) => d.id === a.dealId)
    );
    const res = computeResonance(deals, INITIAL_PILLARS, attrs, {
      ...BASE_FILTERS,
      minSampleWarningThreshold: 8,
    });

    expect(res.summary.baselineWinRate).toBe(0.5);
    const compliance = res.pillarRows.find(
      (r) => r.pillarId === 'compliance-governance'
    );
    expect(compliance).toBeDefined();
    expect(compliance?.wonMentions).toBe(1);
    expect(compliance?.lostMentions).toBe(0);
    expect(compliance?.wonMentionShare).toBe(0.5);
    expect(compliance?.lostMentionShare).toBe(0);
    expect(compliance?.resonanceDeltaPp).toBeCloseTo(50, 5);
    expect(compliance?.winRateLiftPp).toBeCloseTo(50, 5);
    expect(compliance?.isLowSample).toBe(true);
  });

  it('handles empty filter slices without NaN', () => {
    const res = computeResonance(
      INITIAL_DEALS,
      INITIAL_PILLARS,
      INITIAL_ATTRIBUTIONS,
      {
        ...BASE_FILTERS,
        searchQuery: 'non-existent-account-xyz-999',
      }
    );
    expect(res.summary.filteredCount).toBe(0);
    expect(res.summary.baselineWinRate).toBe(0);
    expect(res.summary.avgAcv).toBe(0);
    expect(res.summary.topWinningPillar).toBeNull();
    expect(res.summary.topLossDriver).toBeNull();
    for (const row of res.pillarRows) {
      expect(Number.isNaN(row.resonanceDeltaPp)).toBe(false);
      expect(Number.isNaN(row.winRateLiftPp)).toBe(false);
    }
  });

  it('triggers survivorship bias warning when lost interview coverage drops below threshold', () => {
    const res = computeResonance(
      INITIAL_DEALS,
      INITIAL_PILLARS,
      INITIAL_ATTRIBUTIONS,
      {
        ...BASE_FILTERS,
        survivorshipBiasThreshold: 40,
      }
    );
    expect(res.summary.lostInterviewCoveragePct).toBeLessThan(40);
    expect(res.summary.survivorshipBiasWarning).toBe(true);
  });

  it('formats signed percentage points cleanly', () => {
    expect(formatSignedPp(14.23)).toBe('+14.2 pp');
    expect(formatSignedPp(-8.5)).toBe('-8.5 pp');
    expect(formatSignedPp(0)).toBe('0.0 pp');
  });
});

