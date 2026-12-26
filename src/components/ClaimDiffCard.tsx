import { Check, Info, RotateCcw, X } from 'lucide-react';
import type {
  AuditStatus,
  DealRecord,
  MessagingPillar,
  SignalAttribution,
} from '../types/domain';

interface ClaimDiffCardProps {
  deal: DealRecord;
  attributions: SignalAttribution[];
  pillars: MessagingPillar[];
  onResolve: (
    attributionId: string,
    status: AuditStatus,
    updates?: { pillarId?: string }
  ) => void;
}

function renderWithHighlight(text: string, quote?: string) {
  if (!quote) return text;
  const trimmed = quote.trim().replace(/^["']|["']$/g, '');
  if (trimmed.length < 8) return text;
  const idx = text.toLowerCase().indexOf(trimmed.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="quote-highlight">{text.slice(idx, idx + trimmed.length)}</mark>
      {text.slice(idx + trimmed.length)}
    </>
  );
}

export function ClaimDiffCard({
  deal,
  attributions,
  pillars,
  onResolve,
}: ClaimDiffCardProps) {
  const contradictionItem = attributions.find((a) => a.contradictionFlag);
  const primaryAttr = contradictionItem ?? attributions[0];
  const hasContradiction = Boolean(contradictionItem);
  const interviewHighlight = attributions.find((a) => a.source === 'interview')?.quote;
  const crmHighlight = attributions.find((a) => a.source === 'crm')?.quote;

  const getPillarName = (pillarId: string) =>
    pillarId === 'unmapped_claim'
      ? 'Unmapped Claim'
      : pillars.find((p) => p.id === pillarId)?.name ?? pillarId;

  return (
    <article
      className={`diff-card ${
        hasContradiction
          ? 'has-contradiction'
          : deal.interviewExcerpt
            ? ''
            : 'has-caution'
      }`}
    >
      <div className="diff-card-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {hasContradiction ? (
            <span className="badge badge-info">
              <Info size={11} />
              Contradiction Flag
            </span>
          ) : (
            <span className="badge badge-neutral">Claim-vs-Reality Diff</span>
          )}
          {deal.crmLossReason && (
            <span className="text-caption mono">CRM Reason: {deal.crmLossReason}</span>
          )}
        </div>
        {primaryAttr && (
          <span
            className={`badge ${
              primaryAttr.auditStatus === 'confirmed'
                ? 'badge-win'
                : primaryAttr.auditStatus === 'dismissed'
                  ? 'badge-neutral'
                  : 'badge-caution'
            }`}
          >
            {primaryAttr.auditStatus}
          </span>
        )}
      </div>

      {hasContradiction && contradictionItem?.contradictionSummary && (
        <div
          style={{
            padding: '8px 12px',
            backgroundColor: 'var(--signal-info-bg)',
            borderBottom: '1px solid var(--border-hairline)',
            fontSize: 12,
            color: 'var(--text-primary)',
          }}
        >
          {contradictionItem.contradictionSummary}
        </div>
      )}

      <div className="diff-columns">
        <div className="diff-col">
          <div className="diff-col-label">
            <span>CRM Opportunity Note</span>
            <span className="mono">{deal.repName}</span>
          </div>
          <div className="quote-box">
            {renderWithHighlight(deal.crmNote, crmHighlight)}
          </div>
        </div>

        <div className="diff-col">
          <div className="diff-col-label">
            <span>Buyer Interview Excerpt</span>
            <span className="mono">{deal.interviewDate ?? 'Missing'}</span>
          </div>
          {deal.interviewExcerpt ? (
            <div className="quote-box">
              {renderWithHighlight(deal.interviewExcerpt, interviewHighlight)}
            </div>
          ) : (
            <div
              className="quote-box"
              style={{
                color: 'var(--signal-caution)',
                backgroundColor: 'var(--signal-caution-bg)',
                borderColor: 'var(--signal-caution-border)',
              }}
            >
              No post-mortem interview recorded. Relying solely on CRM notes may introduce survivorship bias.
            </div>
          )}
        </div>
      </div>

      {attributions.length > 0 && (
        <div
          style={{
            borderTop: '1px solid var(--border-hairline)',
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div className="diff-col-label">
            <span>Grounded Signal Attributions ({attributions.length})</span>
          </div>
          {attributions.map((attr) => (
            <div
              key={attr.id}
              style={{
                padding: '8px 10px',
                border: '1px solid var(--border-hairline)',
                borderRadius: 'var(--radius-ctrl)',
                backgroundColor: 'var(--bg-canvas)',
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
                  gap: 6,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, fontSize: 12 }}>
                    {getPillarName(attr.pillarId)}
                  </span>
                  <span
                    className={`badge ${
                      attr.polarity === 'reinforced_win'
                        ? 'badge-win'
                        : attr.polarity === 'deal_breaker'
                          ? 'badge-loss'
                          : attr.polarity === 'objection'
                            ? 'badge-caution'
                            : 'badge-neutral'
                    }`}
                  >
                    {attr.polarity.replace('_', ' ')}
                  </span>
                </div>
                <span className="text-micro-mono" style={{ color: 'var(--text-muted)' }}>
                  conf {(attr.confidence * 100).toFixed(0)}% · {attr.source}
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                “{attr.quote}”
              </div>
              <div className="disposition-bar" style={{ padding: '6px 0 0', borderTop: '1px solid var(--border-hairline)', background: 'transparent' }}>
                <span className="text-caption mono">Status: {attr.auditStatus}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-win"
                    onClick={() => onResolve(attr.id, 'confirmed')}
                    disabled={attr.auditStatus === 'confirmed'}
                  >
                    <Check size={12} /> Confirm
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onResolve(attr.id, 'dismissed')}
                    disabled={attr.auditStatus === 'dismissed'}
                  >
                    <X size={12} /> Dismiss
                  </button>
                  {attr.auditStatus !== 'pending' && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onResolve(attr.id, 'pending')}
                      title="Reopen for audit"
                    >
                      <RotateCcw size={11} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

