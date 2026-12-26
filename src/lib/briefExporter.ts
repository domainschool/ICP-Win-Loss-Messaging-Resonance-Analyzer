import type {
  FilterState,
  ResonanceResult,
  SignalAttribution,
} from '../types/domain';
import { formatCurrency, formatPct, formatSignedPp } from './resonanceEngine';

export function buildMarkdownBrief(
  result: ResonanceResult,
  attributions: SignalAttribution[],
  filters: FilterState
): string {
  const { summary, pillarRows, filteredDeals } = result;
  const dealIds = new Set(filteredDeals.map((d) => d.id));
  const activeAttr = attributions.filter(
    (a) => dealIds.has(a.dealId) && a.auditStatus !== 'dismissed'
  );

  const filterParts: string[] = [];
  if (filters.industries.length) filterParts.push(`Industry: ${filters.industries.join(', ')}`);
  if (filters.segments.length) filterParts.push(`Segment: ${filters.segments.join(', ')}`);
  if (filters.outcomes.length) filterParts.push(`Outcome: ${filters.outcomes.join(', ')}`);
  if (filters.personas.length) filterParts.push(`Persona: ${filters.personas.join(', ')}`);
  if (filters.competitors.length) filterParts.push(`Competitor: ${filters.competitors.join(', ')}`);
  if (filters.contradictionsOnly) filterParts.push('Contradictions Only');
  const sliceLabel = filterParts.length > 0 ? filterParts.join(' | ') : 'All ICP Segments';

  const lines: string[] = [
    '# ICP Win Loss & Messaging Resonance Brief',
    '',
    `**Slice:** ${sliceLabel}`,
    `**Generated:** ${new Date().toISOString().slice(0, 10)}`,
    `**Deals Analyzed:** ${summary.filteredCount} (${summary.wonCount} Won / ${summary.lostCount} Lost)`,
    `**Baseline Win Rate:** ${formatPct(summary.baselineWinRate)}`,
    `**Average ACV:** ${formatCurrency(summary.avgAcv)}`,
    `**Buyer Interview Coverage:** ${summary.interviewCoveragePct.toFixed(1)}% (Lost Coverage: ${summary.lostInterviewCoveragePct.toFixed(1)}%)`,
    '',
  ];

  if (summary.survivorshipBiasWarning || summary.lowSamplePillarCount > 0) {
    lines.push('## Statistical Guardrails & Bias Caveats');
    if (summary.survivorshipBiasWarning) {
      lines.push(
        `- **Survivorship Bias Warning:** Closed-lost interview coverage (${summary.lostInterviewCoveragePct.toFixed(1)}%) is below the ${filters.survivorshipBiasThreshold}% threshold.`
      );
    }
    if (summary.lowSamplePillarCount > 0) {
      lines.push(
        `- **Low-Sample Pillars:** ${summary.lowSamplePillarCount} pillar(s) have fewer than ${filters.minSampleWarningThreshold} deals in this slice.`
      );
    }
    lines.push('');
  }

  lines.push('## Messaging Resonance Matrix');
  lines.push('');
  lines.push('| Pillar | Won % | Lost % | Resonance Delta | Win Lift | Sample (n) | Guardrail |');
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | --- |');

  for (const row of pillarRows) {
    const guardrail =
      row.totalDealsWithPillar === 0
        ? 'Empty'
        : row.isLowSample
          ? `Low sample (n<${filters.minSampleWarningThreshold})`
          : row.contradictionCount > 0
            ? `${row.contradictionCount} contradiction(s)`
            : 'OK';
    lines.push(
      `| ${row.name} | ${formatPct(row.wonMentionShare)} | ${formatPct(row.lostMentionShare)} | ${formatSignedPp(row.resonanceDeltaPp)} | ${formatSignedPp(row.winRateLiftPp)} | ${row.totalDealsWithPillar} | ${guardrail} |`
    );
  }

  lines.push('');
  lines.push('## Verified Contradictions (CRM vs. Buyer Interview)');
  lines.push('');

  const contradictions = activeAttr.filter((a) => a.contradictionFlag);
  if (contradictions.length === 0) {
    lines.push('_No active CRM-vs-interview contradictions in the selected slice._');
  } else {
    for (const c of contradictions) {
      lines.push(`- **${c.dealId}** — ${c.contradictionSummary ?? 'Source conflict detected.'}`);
      lines.push(`  > "${c.quote}" _(${c.source}, status: ${c.auditStatus})_`);
    }
  }

  lines.push('');
  lines.push('## Top Evidence Citations');
  lines.push('');
  const topEvidence = activeAttr
    .filter((a) => a.source === 'interview' && a.pillarId !== 'unmapped_claim')
    .slice(0, 6);
  for (const ev of topEvidence) {
    lines.push(
      `- **${ev.dealId}** [${ev.pillarId} · ${ev.polarity} · conf ${(ev.confidence * 100).toFixed(0)}%]: "${ev.quote}"`
    );
  }

  return lines.join('\n');
}

export function buildJsonBrief(
  result: ResonanceResult,
  attributions: SignalAttribution[],
  filters: FilterState
): string {
  const dealIds = new Set(result.filteredDeals.map((d) => d.id));
  const payload = {
    generatedAt: new Date().toISOString(),
    filters,
    summary: result.summary,
    pillarMetrics: result.pillarRows,
    citations: attributions.filter(
      (a) => dealIds.has(a.dealId) && a.auditStatus !== 'dismissed'
    ),
  };
  return JSON.stringify(payload, null, 2);
}

