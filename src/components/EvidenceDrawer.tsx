import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AuditStatus,
  DealRecord,
  DrawerContext,
  MessagingPillar,
  PillarMetrics,
  SignalAttribution,
} from '../types/domain';
import {
  formatCurrency,
  formatPct,
  formatSignedPp,
} from '../lib/resonanceEngine';
import { ClaimDiffCard } from './ClaimDiffCard';

interface EvidenceDrawerProps {
  context: DrawerContext;
  deals: DealRecord[];
  pillars: MessagingPillar[];
  pillarRows: PillarMetrics[];
  attributions: SignalAttribution[];
  onClose: () => void;
  onSelectDeal: (dealId: string) => void;
  onResolveAttribution: (
    attributionId: string,
    status: AuditStatus,
    updates?: { pillarId?: string }
  ) => void;
}

export function EvidenceDrawer({
  context,
  deals,
  pillars,
  pillarRows,
  attributions,
  onClose,
  onSelectDeal,
  onResolveAttribution,
}: EvidenceDrawerProps) {
  useEffect(() => {
    if (!context) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [context, onClose]);

  if (!context) return null;

  const deal =
    context.kind === 'deal'
      ? deals.find((d) => d.id === context.dealId)
      : undefined;

  const pillarMetrics =
    context.kind === 'pillar'
      ? pillarRows.find((r) => r.pillarId === context.pillarId)
      : undefined;

  const dealAttributions = deal
    ? attributions.filter((a) => a.dealId === deal.id)
    : [];

  const pillarDeals = pillarMetrics
    ? deals.filter((d) => pillarMetrics.dealIds.includes(d.id))
    : [];

  return (
    <div
      className="drawer-scrim"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        deal
          ? `Evidence drawer for ${deal.accountName}`
          : `Evidence drawer for ${pillarMetrics?.name ?? 'pillar'}`
      }
    >
      <aside
        className="evidence-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            {deal ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <span className="text-micro-mono" style={{ color: 'var(--text-muted)' }}>
                    {deal.id}
                  </span>
                  {deal.outcome === 'won' ? (
                    <span className="badge badge-win">
                      <CheckCircle2 size={10} /> Won
                    </span>
                  ) : (
                    <span className="badge badge-loss">
                      <XCircle size={10} /> Lost
                    </span>
                  )}
                </div>
                <h2 className="text-h2">{deal.accountName}</h2>
                <p className="text-caption" style={{ margin: '2px 0 0' }}>
                  {deal.industry} · {deal.segment} · {deal.personaRole}
                </p>
              </>
            ) : pillarMetrics ? (
              <>
                <div className="text-caption mono" style={{ marginBottom: 4 }}>
                  MESSAGING PILLAR RECEIPTS
                </div>
                <h2 className="text-h2">{pillarMetrics.name}</h2>
                <p className="text-caption" style={{ margin: '2px 0 0' }}>
                  {pillarMetrics.description}
                </p>
              </>
            ) : null}
          </div>

          <button
            type="button"
            className="btn btn-icon btn-sm"
            onClick={onClose}
            aria-label="Close evidence drawer"
          >
            <X size={15} />
          </button>
        </div>

        <div className="drawer-body">
          {deal && (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                }}
              >
                <div className="panel" style={{ padding: '8px 10px' }}>
                  <div className="text-caption" style={{ fontSize: 11 }}>ACV</div>
                  <div className="mono" style={{ fontWeight: 600 }}>
                    {formatCurrency(deal.acv)}
                  </div>
                </div>
                <div className="panel" style={{ padding: '8px 10px' }}>
                  <div className="text-caption" style={{ fontSize: 11 }}>Competitor</div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{deal.competitor}</div>
                </div>
                <div className="panel" style={{ padding: '8px 10px' }}>
                  <div className="text-caption" style={{ fontSize: 11 }}>Closed</div>
                  <div className="mono" style={{ fontWeight: 600, fontSize: 12 }}>
                    {deal.closeDate}
                  </div>
                </div>
              </div>

              <ClaimDiffCard
                deal={deal}
                attributions={dealAttributions}
                pillars={pillars}
                onResolve={onResolveAttribution}
              />
            </>
          )}

          {pillarMetrics && (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 8,
                }}
              >
                <div className="panel" style={{ padding: '10px 12px' }}>
                  <div className="text-caption" style={{ fontSize: 11 }}>
                    Resonance Delta
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: 20,
                      fontWeight: 600,
                      color:
                        pillarMetrics.resonanceDeltaPp >= 0
                          ? 'var(--signal-win)'
                          : 'var(--signal-loss)',
                    }}
                  >
                    {formatSignedPp(pillarMetrics.resonanceDeltaPp)}
                  </div>
                </div>
                <div className="panel" style={{ padding: '10px 12px' }}>
                  <div className="text-caption" style={{ fontSize: 11 }}>
                    Win-Rate Lift
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 600 }}>
                    {formatSignedPp(pillarMetrics.winRateLiftPp)}
                  </div>
                </div>
                <div className="panel" style={{ padding: '10px 12px' }}>
                  <div className="text-caption" style={{ fontSize: 11 }}>
                    Mention Share (W / L)
                  </div>
                  <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>
                    {formatPct(pillarMetrics.wonMentionShare)} /{' '}
                    {formatPct(pillarMetrics.lostMentionShare)}
                  </div>
                </div>
                <div className="panel" style={{ padding: '10px 12px' }}>
                  <div className="text-caption" style={{ fontSize: 11 }}>
                    Sample Count (n)
                  </div>
                  <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>
                    {pillarMetrics.totalDealsWithPillar} ({pillarMetrics.wonMentions}W /{' '}
                    {pillarMetrics.lostMentions}L)
                  </div>
                </div>
              </div>

              {pillarMetrics.sampleWarning && (
                <div
                  className="badge badge-caution"
                  style={{ width: '100%', padding: '8px 10px', justifyContent: 'flex-start' }}
                >
                  <AlertTriangle size={13} />
                  {pillarMetrics.sampleWarning}
                </div>
              )}

              <div>
                <h3 className="text-h3" style={{ marginBottom: 8 }}>
                  Cited Opportunities ({pillarDeals.length})
                </h3>
                {pillarDeals.length === 0 ? (
                  <p className="text-caption">
                    No deals cite this pillar inside the active filter slice.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {pillarDeals.map((d) => {
                      const attr = attributions.find(
                        (a) =>
                          a.dealId === d.id &&
                          a.pillarId === pillarMetrics.pillarId &&
                          a.auditStatus !== 'dismissed'
                      );
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => onSelectDeal(d.id)}
                          className="panel"
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            textAlign: 'left',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 8,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span className="text-micro-mono" style={{ color: 'var(--text-muted)' }}>
                                {d.id}
                              </span>
                              <span style={{ fontWeight: 600, fontSize: 13 }}>
                                {d.accountName}
                              </span>
                            </div>
                            <span
                              className={`badge ${
                                d.outcome === 'won' ? 'badge-win' : 'badge-loss'
                              }`}
                            >
                              {d.outcome}
                            </span>
                          </div>
                          {attr && (
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                              “{attr.quote}”
                            </div>
                          )}
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              fontSize: 11,
                              color: 'var(--text-muted)',
                            }}
                          >
                            <span>
                              {d.industry} · {d.segment} · {formatCurrency(d.acv)}
                            </span>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                color: 'var(--brand-primary)',
                                fontWeight: 600,
                              }}
                            >
                              Diff <ArrowRight size={11} />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="drawer-footer">
          <span className="text-caption">
            Press <kbd className="mono">Esc</kbd> to close
          </span>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}

