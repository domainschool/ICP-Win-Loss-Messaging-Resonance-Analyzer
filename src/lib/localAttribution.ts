import type {
  DealRecord,
  MessagingPillar,
  Polarity,
  SignalAttribution,
} from '../types/domain';

const PRICE_TERMS = ['price', 'pricing', 'cost', 'discount', 'expensive', 'budget'];
const SECURITY_OR_INTEGRATION_TERMS = [
  'soc2',
  'soc 2',
  'iso',
  'security',
  'encryption',
  'rbac',
  'scim',
  'sso',
  'integration',
  'webhook',
  'erp',
  'netsuite',
  'sap',
  'migration',
  'cutover',
];

function extractMatchingSentence(text: string, keyword: string): string {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const found = sentences.find((s) => s.toLowerCase().includes(keyword.toLowerCase()));
  if (found && found.trim().length > 0) return found.trim();
  return text.trim().slice(0, 180);
}

/**
 * Deterministic rule-based local preview tagger used in MVP 1 ingestion.
 * In Tier 2, this is replaced by server-side structured LLM extraction with
 * verbatim substring verification.
 */
export function runLocalAttributionPreview(
  deal: DealRecord,
  pillars: MessagingPillar[],
  idPrefix: string
): SignalAttribution[] {
  const combinedSource: { source: 'interview' | 'crm'; text: string }[] = [];
  if (deal.interviewExcerpt && deal.interviewExcerpt.trim().length > 0) {
    combinedSource.push({ source: 'interview', text: deal.interviewExcerpt.trim() });
  }
  combinedSource.push({ source: 'crm', text: deal.crmNote.trim() });

  const crmLower = `${deal.crmLossReason ?? ''} ${deal.crmNote}`.toLowerCase();
  const interviewLower = (deal.interviewExcerpt ?? '').toLowerCase();

  const crmBlamesPrice = PRICE_TERMS.some((term) => crmLower.includes(term));
  const interviewBlamesOther = SECURITY_OR_INTEGRATION_TERMS.some((term) =>
    interviewLower.includes(term)
  );
  const hasContradiction =
    deal.outcome === 'lost' &&
    Boolean(deal.interviewExcerpt) &&
    crmBlamesPrice &&
    interviewBlamesOther;

  const results: SignalAttribution[] = [];
  const seenPillars = new Set<string>();

  for (const entry of combinedSource) {
    const lower = entry.text.toLowerCase();
    for (const pillar of pillars) {
      if (seenPillars.has(pillar.id)) continue;
      const matchedKeyword = pillar.keywords.find((kw) =>
        lower.includes(kw.toLowerCase())
      );
      if (!matchedKeyword) continue;

      seenPillars.add(pillar.id);
      const quote = extractMatchingSentence(entry.text, matchedKeyword);

      let polarity: Polarity =
        deal.outcome === 'won' ? 'reinforced_win' : 'objection';
      if (deal.outcome === 'lost') {
        const strongLossWords = ['block', 'veto', 'failed', 'missing', 'killed', 'deal-breaker'];
        const isHardBlocker = strongLossWords.some((w) => lower.includes(w));
        if (isHardBlocker || hasContradiction) {
          polarity = 'deal_breaker';
        }
      }

      const confidence =
        entry.source === 'interview'
          ? hasContradiction
            ? 0.88
            : 0.84
          : 0.69;

      results.push({
        id: `${idPrefix}-${results.length + 1}`,
        dealId: deal.id,
        pillarId: pillar.id,
        polarity,
        confidence,
        quote,
        source: entry.source,
        contradictionFlag: hasContradiction && entry.source === 'interview',
        contradictionSummary: hasContradiction
          ? 'CRM cites Price; buyer interview reveals security, integration, or migration friction.'
          : undefined,
        auditStatus:
          hasContradiction || confidence < 0.72 ? 'pending' : 'confirmed',
      });
    }
  }

  if (results.length === 0) {
    const fallbackText =
      deal.interviewExcerpt && deal.interviewExcerpt.trim().length > 0
        ? deal.interviewExcerpt.trim()
        : deal.crmNote.trim();
    results.push({
      id: `${idPrefix}-1`,
      dealId: deal.id,
      pillarId: 'unmapped_claim',
      polarity: deal.outcome === 'won' ? 'reinforced_win' : 'neutral',
      confidence: 0.52,
      quote: fallbackText.slice(0, 180),
      source: deal.interviewExcerpt ? 'interview' : 'crm',
      contradictionFlag: false,
      auditStatus: 'pending',
    });
  }

  return results;
}

