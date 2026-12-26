import { AlertTriangle, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import type { PillarMetrics } from '../types/domain';
import { formatPct, formatSignedPp } from '../lib/resonanceEngine';

interface ResonanceMatrixProps {
  rows: PillarMetrics[];
  selectedPillarId: string | null;
  lowSampleHighlight: boolean;
  minSampleThreshold: number;
  onSelectPillar: (pillarId: string) => void;
}

export function ResonanceMatrix({
  rows,
  selectedPillarId,
  lowSampleHighlight,
  minSampleThreshold,
  onSelectPillar,
}: ResonanceMatrixProps) {
  const maxAbsDelta = Math.max(
    10,
    ...rows.map((r) => Math.abs(r.resonanceDeltaPp))
  );

  return (
    <section className="panel" aria-label="Messaging Resonance Delta Matrix">
      <div className="panel-header">
        <div>
          <h2 className="text-h2">Resonance Delta Matrix</h2>
          <p className="text-caption" style={{ margin: '2px 0 0' }}>
            Delta = Won Mention Share minus Lost Mention Share (percentage points). Click any row to inspect verbatim evidence.
          </p>
        </div>
        <span className="badge badge-neutral">
          Guardrail: n &lt; {minSampleThreshold}
        </span>
      </div>

      <div className="table-scroll">
        <table className="ledger-table">
          <thead>
            <tr>
              <th className="sticky-col" style={{ minWidth: 220 }}>
                Messaging Pillar
              </th>
              <th className="num">Won %</th>
              <th className="num">Lost %</th>
              <th className="num">Delta (pp)</th>
              <th>Diverging Share</th>
              <th className="num">Win Lift</th>
              <th className="num">Sample (n)</th>
              <th>Confidence / Flag</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isSelected = selectedPillarId === row.pillarId;
              const isEmpty = row.totalDealsWithPillar === 0;
              const barPct = Math.min(
                100,
                (Math.abs(row.resonanceDeltaPp) / maxAbsDelta) * 100
              );
              const isPositive = row.resonanceDeltaPp >= 0;

              return (
                <tr
                  key={row.pillarId}
                  className={[
                    isSelected ? 'selected' : '',
                    isEmpty ? 'empty-slice' : '',
                    lowSampleHighlight && row.isLowSample ? 'low-sample-muted' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => onSelectPillar(row.pillarId)}
                >
                  <td className="sticky-col">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {row.name}
                        </div>
                        <div className="text-caption" style={{ fontSize: 11 }}>
                          {row.targetPersona}
                          {row.weight !== 1 ? (
                            <span className="mono"> · w={row.weight.toFixed(1)}x</span>
                          ) : null}
                        </div>
                      </div>
                      <span className="inspect-hint">
                        Inspect <ArrowRight size={11} />
                      </span>
                    </div>
                  </td>

                  <td className="num">{formatPct(row.wonMentionShare)}</td>
                  <td className="num">{formatPct(row.lostMentionShare)}</td>

                  <td className="num">
                    {isEmpty ? (
                      <span className="text-caption">—</span>
                    ) : (
                      <span
                        className={`badge ${
                          row.resonanceDeltaPp > 0
                            ? 'badge-win'
                            : row.resonanceDeltaPp < 0
                              ? 'badge-loss'
                              : 'badge-neutral'
                        }`}
                      >
                        {formatSignedPp(row.resonanceDeltaPp)}
                      </span>
                    )}
                  </td>

                  <td>
                    <div
                      className="diverging-bar-wrap"
                      title={`Won share minus lost share: ${formatSignedPp(row.resonanceDeltaPp)}`}
                    >
                      <div className="diverging-bar-track">
                        <div className="diverging-half-left">
                          {!isEmpty && !isPositive && (
                            <div
                              className="diverging-fill-loss"
                              style={{ width: `${barPct}%` }}
                            />
                          )}
                        </div>
                        <div className="diverging-axis" />
                        <div className="diverging-half-right">
                          {!isEmpty && isPositive && (
                            <div
                              className="diverging-fill-win"
                              style={{ width: `${barPct}%` }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="num">
                    {isEmpty ? (
                      <span className="text-caption">—</span>
                    ) : (
                      <span
                        style={{
                          fontWeight: 600,
                          color:
                            row.winRateLiftPp > 0
                              ? 'var(--signal-win)'
                              : row.winRateLiftPp < 0
                                ? 'var(--signal-loss)'
                                : 'var(--text-secondary)',
                        }}
                      >
                        {formatSignedPp(row.winRateLiftPp)}
                      </span>
                    )}
                  </td>

                  <td className="num">
                    <span style={{ fontWeight: 600 }}>{row.totalDealsWithPillar}</span>
                    <span className="text-caption" style={{ marginLeft: 4 }}>
                      ({row.wonMentions}W/{row.lostMentions}L)
                    </span>
                  </td>

                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {isEmpty ? (
                        <span className="text-caption">Insufficient deals</span>
                      ) : row.isLowSample ? (
                        <span className="badge badge-caution">
                          <AlertTriangle size={11} />
                          Low Sample
                        </span>
                      ) : (
                        <span className="badge badge-win">
                          <CheckCircle2 size={11} />
                          Sufficient
                        </span>
                      )}

                      {row.contradictionCount > 0 && (
                        <span className="badge badge-info">
                          <Info size={11} />
                          {row.contradictionCount} Conflict
                          {row.contradictionCount === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

