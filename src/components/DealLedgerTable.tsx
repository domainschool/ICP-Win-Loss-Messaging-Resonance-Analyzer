import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  FileText,
  Info,
  XCircle,
} from 'lucide-react';
import type { DealRecord, SignalAttribution } from '../types/domain';
import { formatCurrency } from '../lib/resonanceEngine';

interface DealLedgerTableProps {
  deals: DealRecord[];
  attributions: SignalAttribution[];
  selectedDealId: string | null;
  onSelectDeal: (dealId: string) => void;
}

type SortKey = 'closeDate' | 'acv' | 'accountName' | 'outcome';

export function DealLedgerTable({
  deals,
  attributions,
  selectedDealId,
  onSelectDeal,
}: DealLedgerTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('closeDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const contradictionSet = useMemo(() => {
    return new Set(
      attributions
        .filter((a) => a.contradictionFlag && a.auditStatus !== 'dismissed')
        .map((a) => a.dealId)
    );
  }, [attributions]);

  const sortedDeals = useMemo(() => {
    const copy = [...deals];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'acv') cmp = a.acv - b.acv;
      else if (sortKey === 'closeDate') cmp = a.closeDate.localeCompare(b.closeDate);
      else if (sortKey === 'accountName')
        cmp = a.accountName.localeCompare(b.accountName);
      else cmp = a.outcome.localeCompare(b.outcome);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [deals, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'accountName' ? 'asc' : 'desc');
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />;
  };

  return (
    <section className="panel" aria-label="Filtered Opportunity Ledger">
      <div className="panel-header">
        <div>
          <h2 className="text-h2">Opportunity Ledger</h2>
          <p className="text-caption" style={{ margin: '2px 0 0' }}>
            Every deal underlying the active matrix. Click a row to open the Claim-vs-Reality Diff Drawer.
          </p>
        </div>
        <span className="text-micro-mono" style={{ color: 'var(--text-secondary)' }}>
          {deals.length} record{deals.length === 1 ? '' : 's'}
        </span>
      </div>

      {deals.length === 0 ? (
        <div className="empty-state">
          <strong className="text-h3">No opportunities match the active filters</strong>
          <p className="text-caption">
            Broaden your ICP filters or reset search terms to inspect deal evidence.
          </p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Deal ID</th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('accountName')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      fontWeight: 600,
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: 'inherit',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    Account {renderSortIcon('accountName')}
                  </button>
                </th>
                <th>ICP Slice</th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('outcome')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      fontWeight: 600,
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: 'inherit',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    Outcome {renderSortIcon('outcome')}
                  </button>
                </th>
                <th className="num">
                  <button
                    type="button"
                    onClick={() => toggleSort('acv')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      fontWeight: 600,
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: 'inherit',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    ACV {renderSortIcon('acv')}
                  </button>
                </th>
                <th>Competitor</th>
                <th>Evidence Flags</th>
                <th className="num">
                  <button
                    type="button"
                    onClick={() => toggleSort('closeDate')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      fontWeight: 600,
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: 'inherit',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    Close Date {renderSortIcon('closeDate')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedDeals.map((deal) => {
                const isSelected = selectedDealId === deal.id;
                const hasContradiction = contradictionSet.has(deal.id);
                const hasTranscript = Boolean(deal.interviewExcerpt);

                return (
                  <tr
                    key={deal.id}
                    className={isSelected ? 'selected' : ''}
                    onClick={() => onSelectDeal(deal.id)}
                  >
                    <td className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {deal.id}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{deal.accountName}</div>
                      <div className="text-caption" style={{ fontSize: 11 }}>
                        {deal.personaRole} · {deal.repName}
                      </div>
                    </td>
                    <td>
                      <div>{deal.industry}</div>
                      <div className="text-caption" style={{ fontSize: 11 }}>
                        {deal.segment}
                      </div>
                    </td>
                    <td>
                      {deal.outcome === 'won' ? (
                        <span className="badge badge-win">
                          <CheckCircle2 size={11} />
                          Won
                        </span>
                      ) : (
                        <span className="badge badge-loss">
                          <XCircle size={11} />
                          Lost
                        </span>
                      )}
                    </td>
                    <td className="num">{formatCurrency(deal.acv)}</td>
                    <td>{deal.competitor}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {hasTranscript ? (
                          <span className="badge badge-neutral">
                            <FileText size={10} />
                            Transcript
                          </span>
                        ) : (
                          <span className="text-caption" style={{ fontSize: 11 }}>
                            CRM only
                          </span>
                        )}
                        {hasContradiction && (
                          <span className="badge badge-info">
                            <Info size={10} />
                            Contradiction
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="num" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {deal.closeDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

