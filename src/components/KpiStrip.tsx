import { TrendingDown, TrendingUp } from 'lucide-react';
import type { WorkspaceSummary } from '../types/domain';
import {
  formatCurrency,
  formatPct,
  formatSignedPp,
} from '../lib/resonanceEngine';

interface KpiStripProps {
  summary: WorkspaceSummary;
  onInspectPillar: (pillarId: string) => void;
}

export function KpiStrip({ summary, onInspectPillar }: KpiStripProps) {
  const topWin = summary.topWinningPillar;
  const topLoss = summary.topLossDriver;

  return (
    <section className="kpi-strip" aria-label="Filtered workspace KPIs">
      <div className="kpi-tile">
        <div className="kpi-tile-label">Filtered Deal Count</div>
        <div className="kpi-tile-value">{summary.filteredCount}</div>
        <div className="kpi-tile-sub mono">
          <span style={{ color: 'var(--signal-win)' }}>{summary.wonCount}W</span>
          <span>/</span>
          <span style={{ color: 'var(--signal-loss)' }}>{summary.lostCount}L</span>
          <span>· {summary.interviewCoveragePct.toFixed(0)}% w/ transcript</span>
        </div>
      </div>

      <div className="kpi-tile">
        <div className="kpi-tile-label">Baseline Win Rate</div>
        <div className="kpi-tile-value">{formatPct(summary.baselineWinRate)}</div>
        <div className="kpi-tile-sub">
          Deterministic ratio across active ICP slice
        </div>
      </div>

      <div className="kpi-tile">
        <div className="kpi-tile-label">Average ACV</div>
        <div className="kpi-tile-value">{formatCurrency(summary.avgAcv)}</div>
        <div className="kpi-tile-sub mono">
          Total: {formatCurrency(summary.totalPipelineAcv)}
        </div>
      </div>

      <button
        type="button"
        className="kpi-tile"
        style={{
          textAlign: 'left',
          cursor: topWin ? 'pointer' : 'default',
          borderColor: topWin ? 'var(--signal-win-border)' : 'var(--border-hairline)',
        }}
        disabled={!topWin}
        onClick={() => topWin && onInspectPillar(topWin.pillarId)}
      >
        <div className="kpi-tile-label">
          <span>Top Winning Pillar</span>
          <TrendingUp size={13} style={{ color: 'var(--signal-win)' }} />
        </div>
        <div className="kpi-tile-value pillar-name">
          {topWin ? topWin.name : '—'}
        </div>
        <div className="kpi-tile-sub">
          {topWin ? (
            <>
              <span className="badge badge-win">
                {formatSignedPp(topWin.resonanceDeltaPp)}
              </span>
              <span className="mono">n={topWin.totalDealsWithPillar}</span>
            </>
          ) : (
            <span>No signals in slice</span>
          )}
        </div>
      </button>

      <button
        type="button"
        className="kpi-tile"
        style={{
          textAlign: 'left',
          cursor: topLoss ? 'pointer' : 'default',
          borderColor: topLoss ? 'var(--signal-loss-border)' : 'var(--border-hairline)',
        }}
        disabled={!topLoss}
        onClick={() => topLoss && onInspectPillar(topLoss.pillarId)}
      >
        <div className="kpi-tile-label">
          <span>Top Loss Driver</span>
          <TrendingDown size={13} style={{ color: 'var(--signal-loss)' }} />
        </div>
        <div className="kpi-tile-value pillar-name">
          {topLoss ? topLoss.name : '—'}
        </div>
        <div className="kpi-tile-sub">
          {topLoss ? (
            <>
              <span className="badge badge-loss">
                {formatSignedPp(topLoss.resonanceDeltaPp)}
              </span>
              <span className="mono">
                {topLoss.dealBreakerCount} deal-breaker
                {topLoss.dealBreakerCount === 1 ? '' : 's'}
              </span>
            </>
          ) : (
            <span>No signals in slice</span>
          )}
        </div>
      </button>
    </section>
  );
}

