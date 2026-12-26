import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_ATTRIBUTIONS, INITIAL_DEALS } from '../data/mockDeals';
import { INITIAL_PILLARS } from '../data/mockPillars';
import { runLocalAttributionPreview } from '../lib/localAttribution';
import { computeResonance } from '../lib/resonanceEngine';
import type {
  AuditStatus,
  DealRecord,
  FilterState,
  MessagingPillar,
  SignalAttribution,
} from '../types/domain';

const STORAGE_KEY = 'iwl-workspace-v1';

export const DEFAULT_FILTERS: FilterState = {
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

interface PersistedWorkspace {
  deals: DealRecord[];
  pillars: MessagingPillar[];
  attributions: SignalAttribution[];
}

function loadPersistedState(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        deals: INITIAL_DEALS,
        pillars: INITIAL_PILLARS,
        attributions: INITIAL_ATTRIBUTIONS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    if (
      Array.isArray(parsed.deals) &&
      Array.isArray(parsed.pillars) &&
      Array.isArray(parsed.attributions) &&
      parsed.deals.length > 0 &&
      parsed.pillars.length > 0
    ) {
      return {
        deals: parsed.deals,
        pillars: parsed.pillars,
        attributions: parsed.attributions,
      };
    }
  } catch {
    // Fallback cleanly to deterministic fixtures
  }
  return {
    deals: INITIAL_DEALS,
    pillars: INITIAL_PILLARS,
    attributions: INITIAL_ATTRIBUTIONS,
  };
}

export function useWorkspaceState() {
  const initial = useMemo(() => loadPersistedState(), []);
  const [deals, setDeals] = useState<DealRecord[]>(initial.deals);
  const [pillars, setPillars] = useState<MessagingPillar[]>(initial.pillars);
  const [attributions, setAttributions] = useState<SignalAttribution[]>(
    initial.attributions
  );
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  useEffect(() => {
    try {
      const payload: PersistedWorkspace = { deals, pillars, attributions };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [deals, pillars, attributions]);

  const resonance = useMemo(
    () => computeResonance(deals, pillars, attributions, filters),
    [deals, pillars, attributions, filters]
  );

  const resetFilters = useCallback(() => {
    setFilters((prev) => ({
      ...DEFAULT_FILTERS,
      minSampleWarningThreshold: prev.minSampleWarningThreshold,
      survivorshipBiasThreshold: prev.survivorshipBiasThreshold,
    }));
  }, []);

  const addDeal = useCallback(
    (input: Omit<DealRecord, 'id'>): { deal: DealRecord; created: SignalAttribution[] } => {
      const nextId = `DL-${5000 + deals.length + 1}`;
      const deal: DealRecord = { ...input, id: nextId };
      const created = runLocalAttributionPreview(
        deal,
        pillars,
        `AT-LOCAL-${Date.now().toString(36)}`
      );
      setDeals((prev) => [deal, ...prev]);
      setAttributions((prev) => [...created, ...prev]);
      return { deal, created };
    },
    [deals.length, pillars]
  );

  const addBatchDeals = useCallback(
    (inputs: Omit<DealRecord, 'id'>[]): number => {
      const baseIndex = 5000 + deals.length + 1;
      const newDeals: DealRecord[] = [];
      const newAttributions: SignalAttribution[] = [];
      inputs.forEach((input, idx) => {
        const id = `DL-${baseIndex + idx}`;
        const deal: DealRecord = { ...input, id };
        newDeals.push(deal);
        const extracted = runLocalAttributionPreview(
          deal,
          pillars,
          `AT-BATCH-${Date.now().toString(36)}-${idx}`
        );
        newAttributions.push(...extracted);
      });
      setDeals((prev) => [...newDeals, ...prev]);
      setAttributions((prev) => [...newAttributions, ...prev]);
      return newDeals.length;
    },
    [deals.length, pillars]
  );

  const resolveAttribution = useCallback(
    (
      attributionId: string,
      status: AuditStatus,
      updates?: { pillarId?: string; quote?: string; auditNote?: string }
    ) => {
      setAttributions((prev) =>
        prev.map((item) => {
          if (item.id !== attributionId) return item;
          return {
            ...item,
            auditStatus: status,
            pillarId: updates?.pillarId ?? item.pillarId,
            quote: updates?.quote ?? item.quote,
            auditNote: updates?.auditNote ?? item.auditNote,
            auditedAt: new Date().toISOString(),
          };
        })
      );
    },
    []
  );

  const updatePillar = useCallback(
    (pillarId: string, updates: Partial<Pick<MessagingPillar, 'name' | 'description' | 'weight' | 'targetPersona'>>) => {
      setPillars((prev) =>
        prev.map((pillar) =>
          pillar.id === pillarId ? { ...pillar, ...updates } : pillar
        )
      );
    },
    []
  );

  const resetDemoData = useCallback(() => {
    setDeals(INITIAL_DEALS);
    setPillars(INITIAL_PILLARS);
    setAttributions(INITIAL_ATTRIBUTIONS);
    setFilters(DEFAULT_FILTERS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    deals,
    pillars,
    attributions,
    filters,
    setFilters,
    resetFilters,
    resonance,
    addDeal,
    addBatchDeals,
    resolveAttribution,
    updatePillar,
    resetDemoData,
  };
}

