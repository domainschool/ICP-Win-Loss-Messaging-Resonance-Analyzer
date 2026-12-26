import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Info,
  RotateCcw,
  X,
} from 'lucide-react';
import type {
  AuditStatus,
  DealRecord,
  MessagingPillar,
  SignalAttribution,
} from '../../types/domain';

interface AuditQueueViewProps {
  deals: DealRecord[];
  pillars: MessagingPillar[];
  attributions: SignalAttribution[];
  onResolve: (
    attributionId: string,
    status: AuditStatus,
    updates?: { pillarId?: string; quote?: string; auditNote?: string }
  ) => void;
  onInspectDeal: (dealId: string) => void;
}

export function AuditQueueView({
  deals,
  pillars,
  attributions,
  onResolve,
  onInspectDeal,
}: AuditQueueViewProps) {
  const [filterMode, setFilterMode] = useState<'pending' | 'all'>('pending');
  const [retagSelection, setRetagSelection] = useState<Record<string, string>>({});

  const dealMap = useMemo(() => {
    const map = new Map<string, DealRecord>();
    for (const d of deals) map.set(d.id, d);
    return map;
  }, [deals]);

  const queueItems = useMemo(() => {
    return attributions.filter((a) => {
      const flagged =
        a.confidence < 0.72 || a.contradictionFlag || a.pillarId === 'unmapped_claim';
      if (!flagged) return false;
      if (filterMode === 'pending') return a.auditStatus === 'pending';
      return true;
    });
  }, [attributions, filterMode]);

  const pendingCount = useMemo(
    () =>
      attributions.filter(
        (a) =>
          a.auditStatus === 'pending' &&
          (a.confidence < 0.72 ||
            a.contradictionFlag ||
            a.pillarId === 'unmapped_claim')
      ).length,
    [attributions]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="canvas-header">
        <div>
          <h1 className="text-h1">Audit Queue</h1>
          <p className="text-caption" style={{ margin: '4px 0 0' }}>
            Human-in-the-loop triage for low-confidence extractions (&lt; 72%), unmapped claims, and CRM-vs-interview contradictions.
          </p>
        </div>

        <div className="segmented" role="group" aria-label="Audit queue filter">
          <button
            type="button"
            className={`segmented-btn ${filterMode === 'pending' ? 'active' : ''}`}
            onClick={() => setFilterMode('pending')}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            className={`segmented-btn ${filterMode === 'all' ? 'active' : ''}`}
            onClick={() => setFilterMode('all')}
          >
            All Flagged
          </button>
        </div>
      </div>

      {queueItems.length === 0 ? (
        <div className="panel empty-state">
          <strong className="text-h3">Audit queue is clear</strong>
          <p className="text-caption">
            All flagged contradictions and low-confidence claims have been reviewed.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {queueItems.map((item) => {
            const deal = dealMap.get(item.dealId);
            const selectedPillar = retagSelection[item.id] ?? item.pillarId;

            return (
              <article
                key={item.id}
                className="panel"
                style={{
                  boxShadow: item.contradictionFlag
                    ? 'inset 3px 0 0 var(--signal-info)'
                    : 'inset 3px 0 0 var(--signal-caution)',
                }}
              >
                <div className="panel-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="text-micro-mono" style={{ color: 'var(--text-muted)' }}>
                      {item.id} · {item.dealId}
                    </span>
                    <strong style={{ fontSize: 13 }}>
                      {deal?.accountName ?? 'Unknown Account'}
                    </strong>
                    {item.contradictionFlag && (
                      <span className="badge badge-info">
                        <Info size={11} /> Contradiction
                      </span>
                    )}
                    {item.pillarId === 'unmapped_claim' && (
                      <span className="badge badge-caution">
                        <AlertTriangle size={11} /> Unmapped Claim
                      </span>
                    )}
                    {item.confidence < 0.72 && (
                      <span className="badge badge-caution">
                        Low Conf ({(item.confidence * 100).toFixed(0)}%)
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      className={`badge ${
                        item.auditStatus === 'confirmed'
                          ? 'badge-win'
                          : item.auditStatus === 'retagged'
                            ? 'badge-info'
                            : item.auditStatus === 'dismissed'
                              ? 'badge-neutral'
                              : 'badge-caution'
                      }`}
                    >
                      {item.auditStatus}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onInspectDeal(item.dealId)}
                    >
                      Inspect Diff <ArrowRight size={11} />
                    </button>
                  </div>
                </div>

                <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {item.contradictionSummary && (
                    <div
                      style={{
                        padding: '6px 10px',
                        backgroundColor: 'var(--signal-info-bg)',
                        border: '1px solid var(--signal-info-border)',
                        borderRadius: 'var(--radius-ctrl)',
                        fontSize: 12,
                      }}
                    >
                      {item.contradictionSummary}
                    </div>
                  )}

                  <div className="quote-box">“{item.quote}”</div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <label htmlFor={`retag-${item.id}`} className="text-caption">
                        Pillar Assignment:
                      </label>
                      <select
                        id={`retag-${item.id}`}
                        className="select"
                        style={{ width: 220, height: 28, fontSize: 12 }}
                        value={selectedPillar}
                        onChange={(e) =>
                          setRetagSelection((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                      >
                        <option value="unmapped_claim">Unmapped Claim</option>
                        {pillars.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      {selectedPillar !== item.pillarId && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() =>
                            onResolve(item.id, 'retagged', {
                              pillarId: selectedPillar,
                            })
                          }
                        >
                          Save Re-tag
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-win"
                        onClick={() => onResolve(item.id, 'confirmed')}
                      >
                        <Check size={12} /> Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onResolve(item.id, 'dismissed')}
                      >
                        <X size={12} /> Dismiss
                      </button>
                      {item.auditStatus !== 'pending' && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onResolve(item.id, 'pending')}
                          title="Reopen item"
                        >
                          <RotateCcw size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

