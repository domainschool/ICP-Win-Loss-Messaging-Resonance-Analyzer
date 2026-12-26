import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import type { WorkspaceSummary } from '../types/domain';

interface GuardrailRailProps {
  summary: WorkspaceSummary;
  minSampleThreshold: number;
  survivorshipThreshold: number;
  onOpenAuditQueue: () => void;
  onToggleContradictionsOnly: () => void;
  contradictionsOnly: boolean;
}

export function GuardrailRail({
  summary,
  minSampleThreshold,
  survivorshipThreshold,
  onOpenAuditQueue,
  onToggleContradictionsOnly,
  contradictionsOnly,
}: GuardrailRailProps) {
  const hasCaution =
    summary.survivorshipBiasWarning || summary.lowSamplePillarCount > 0;

  return (
    <div
      className={`guardrail-rail ${hasCaution ? 'has-caution' : ''}`}
      role="status"
      aria-label="Statistical confidence and sample guardrails"
    >
      <div className="guardrail-metrics">
        <div className="guardrail-stat">
          {hasCaution ? (
            <ShieldAlert size={15} style={{ color: 'var(--signal-caution)' }} />
          ) : (
            <CheckCircle2 size={15} style={{ color: 'var(--signal-win)' }} />
          )}
          <span>Total Deals:</span>
          <strong>{summary.filteredCount}</strong>
        </div>

        <div className="guardrail-stat">
          <span>Interview Coverage:</span>
          <strong>{summary.interviewCoveragePct.toFixed(0)}%</strong>
          <span className="text-caption mono">
            (W {summary.wonInterviewCoveragePct.toFixed(0)}% · L{' '}
            {summary.lostInterviewCoveragePct.toFixed(0)}%)
          </span>
        </div>

        <div
          className="guardrail-stat"
          title={`Pillars with fewer than ${minSampleThreshold} deals in the active filter slice`}
        >
          <span>Low-Sample Pillars (n&lt;{minSampleThreshold}):</span>
          <strong
            style={{
              color:
                summary.lowSamplePillarCount > 0
                  ? 'var(--signal-caution)'
                  : 'var(--text-primary)',
            }}
          >
            {summary.lowSamplePillarCount}
          </strong>
        </div>

        {summary.survivorshipBiasWarning && (
          <span
            className="badge badge-caution"
            title={`Closed-lost interview coverage (${summary.lostInterviewCoveragePct.toFixed(1)}%) is below your ${survivorshipThreshold}% threshold.`}
          >
            <AlertTriangle size={11} />
            Survivorship Bias Risk
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {summary.contradictionDealCount > 0 && (
          <button
            type="button"
            className={`btn btn-sm ${contradictionsOnly ? 'btn-primary' : ''}`}
            onClick={onToggleContradictionsOnly}
          >
            <Info size={13} />
            {contradictionsOnly ? 'Showing Contradictions' : 'Contradictions'}:{' '}
            <span className="mono">{summary.contradictionDealCount}</span>
          </button>
        )}

        {summary.pendingAuditCount > 0 && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={onOpenAuditQueue}
            style={{
              borderColor: 'var(--signal-caution-border)',
              backgroundColor: 'var(--signal-caution-bg)',
              color: 'var(--signal-caution)',
            }}
          >
            <AlertTriangle size={13} />
            Audit Queue ({summary.pendingAuditCount})
          </button>
        )}
      </div>
    </div>
  );
}

