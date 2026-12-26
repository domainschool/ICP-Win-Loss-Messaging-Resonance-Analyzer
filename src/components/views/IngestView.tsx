import { useState } from 'react';
import { CheckCircle2, Info, Plus, Upload } from 'lucide-react';
import type {
  Competitor,
  DealRecord,
  Industry,
  Outcome,
  PersonaRole,
  Segment,
  SignalAttribution,
} from '../../types/domain';

interface IngestViewProps {
  onAddDeal: (input: Omit<DealRecord, 'id'>) => {
    deal: DealRecord;
    created: SignalAttribution[];
  };
  onAddBatchDeals: (inputs: Omit<DealRecord, 'id'>[]) => number;
  onInspectDeal: (dealId: string) => void;
}

const SAMPLE_BATCH_JSON = `[
  {
    "accountName": "Summit BioLabs",
    "industry": "Healthcare IT",
    "segment": "Enterprise",
    "acv": 168000,
    "outcome": "lost",
    "closeDate": "2026-12-20",
    "competitor": "VeloStack",
    "personaRole": "Technical Evaluator",
    "stage": "Security Review",
    "repName": "Elena Ortiz",
    "crmLossReason": "Price",
    "crmNote": "Lost on price after procurement pushed for a 20% discount.",
    "interviewExcerpt": "Price was not the issue — we stopped because SSO/SCIM provisioning lacked automated RBAC group sync for our HIPAA audit."
  }
]`;

export function IngestView({
  onAddDeal,
  onAddBatchDeals,
  onInspectDeal,
}: IngestViewProps) {
  const [accountName, setAccountName] = useState('');
  const [industry, setIndustry] = useState<Industry>('FinTech');
  const [segment, setSegment] = useState<Segment>('Mid-Market');
  const [acv, setAcv] = useState('95000');
  const [outcome, setOutcome] = useState<Outcome>('lost');
  const [competitor, setCompetitor] = useState<Competitor>('VeloStack');
  const [personaRole, setPersonaRole] = useState<PersonaRole>('Technical Evaluator');
  const [repName, setRepName] = useState('Hannah Reyes');
  const [crmLossReason, setCrmLossReason] = useState('Price');
  const [crmNote, setCrmNote] = useState('');
  const [interviewExcerpt, setInterviewExcerpt] = useState('');
  const [lastCreated, setLastCreated] = useState<{
    deal: DealRecord;
    created: SignalAttribution[];
  } | null>(null);

  const [batchText, setBatchText] = useState('');
  const [batchFeedback, setBatchFeedback] = useState<{
    kind: 'ok' | 'error';
    message: string;
  } | null>(null);

  const handleSubmitSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName.trim() || !crmNote.trim()) return;
    const numericAcv = Number(acv) || 0;
    const created = onAddDeal({
      accountName: accountName.trim(),
      industry,
      segment,
      acv: numericAcv,
      outcome,
      closeDate: new Date().toISOString().slice(0, 10),
      competitor,
      personaRole,
      stage: outcome === 'won' ? 'Closed Won' : 'Closed Lost',
      repName: repName.trim() || 'Unknown Rep',
      crmLossReason: outcome === 'lost' ? crmLossReason.trim() : undefined,
      crmNote: crmNote.trim(),
      interviewExcerpt: interviewExcerpt.trim() || undefined,
      interviewDate: interviewExcerpt.trim()
        ? new Date().toISOString().slice(0, 10)
        : undefined,
      interviewPersona: interviewExcerpt.trim() ? personaRole : undefined,
    });
    setLastCreated(created);
    setAccountName('');
    setCrmNote('');
    setInterviewExcerpt('');
  };

  const handleImportBatch = () => {
    setBatchFeedback(null);
    try {
      const parsed = JSON.parse(batchText) as unknown;
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setBatchFeedback({
          kind: 'error',
          message: 'Expected a non-empty JSON array of deal objects.',
        });
        return;
      }
      const normalized: Omit<DealRecord, 'id'>[] = parsed.map((raw) => {
        const obj = raw as Partial<DealRecord>;
        return {
          accountName: String(obj.accountName ?? 'Unnamed Account'),
          industry: (obj.industry ?? 'SaaS') as Industry,
          segment: (obj.segment ?? 'Mid-Market') as Segment,
          acv: Number(obj.acv ?? 50000),
          outcome: obj.outcome === 'won' ? 'won' : 'lost',
          closeDate: String(obj.closeDate ?? new Date().toISOString().slice(0, 10)),
          competitor: (obj.competitor ?? 'VeloStack') as Competitor,
          personaRole: (obj.personaRole ?? 'Champion') as PersonaRole,
          stage: String(obj.stage ?? (obj.outcome === 'won' ? 'Closed Won' : 'Closed Lost')),
          repName: String(obj.repName ?? 'Imported Rep'),
          crmLossReason: obj.crmLossReason,
          crmNote: String(obj.crmNote ?? 'Imported CRM note.'),
          interviewExcerpt: obj.interviewExcerpt,
          interviewDate: obj.interviewExcerpt
            ? String(obj.interviewDate ?? new Date().toISOString().slice(0, 10))
            : undefined,
          interviewPersona: obj.interviewExcerpt ? obj.personaRole : undefined,
        };
      });
      const count = onAddBatchDeals(normalized);
      setBatchFeedback({
        kind: 'ok',
        message: `Imported ${count} deal(s). Resonance Matrix and Audit Queue updated deterministically.`,
      });
      setBatchText('');
    } catch (err) {
      setBatchFeedback({
        kind: 'error',
        message:
          err instanceof Error
            ? `Invalid JSON: ${err.message}`
            : 'Unable to parse batch JSON.',
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="canvas-header">
        <div>
          <h1 className="text-h1">Ingest &amp; Stream</h1>
          <p className="text-caption" style={{ margin: '4px 0 0' }}>
            Add individual opportunities or paste batch JSON records. MVP 1 runs deterministic local attribution preview; Tier 2 unlocks server-side Gemini/OpenAI streaming extraction.
          </p>
        </div>
        <span className="badge badge-info">
          <Info size={11} />
          Local Deterministic Preview
        </span>
      </div>

      {lastCreated && (
        <div
          className="panel"
          style={{
            padding: '12px 16px',
            boxShadow: 'inset 3px 0 0 var(--signal-win)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <CheckCircle2 size={16} style={{ color: 'var(--signal-win)' }} />
            <span>
              Added <strong className="mono">{lastCreated.deal.id}</strong> (
              {lastCreated.deal.accountName}) with{' '}
              <strong className="mono">{lastCreated.created.length}</strong>{' '}
              grounded attribution(s).
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => onInspectDeal(lastCreated.deal.id)}
          >
            Inspect Diff Drawer
          </button>
        </div>
      )}

      <section className="panel">
        <div className="panel-header">
          <h2 className="text-h2">Add Deal / Buyer Transcript</h2>
          <span className="text-caption">Recalculates all KPIs &amp; deltas immediately</span>
        </div>
        <form className="panel-body" onSubmit={handleSubmitSingle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="ingest-account">Account Name *</label>
              <input
                id="ingest-account"
                className="input"
                required
                placeholder="e.g., Meridian Cloud Bank"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="ingest-industry">Industry</label>
              <select
                id="ingest-industry"
                className="select"
                value={industry}
                onChange={(e) => setIndustry(e.target.value as Industry)}
              >
                <option value="FinTech">FinTech</option>
                <option value="Healthcare IT">Healthcare IT</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="SaaS">SaaS</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ingest-segment">Segment</label>
              <select
                id="ingest-segment"
                className="select"
                value={segment}
                onChange={(e) => setSegment(e.target.value as Segment)}
              >
                <option value="Enterprise">Enterprise</option>
                <option value="Mid-Market">Mid-Market</option>
                <option value="SMB">SMB</option>
              </select>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="ingest-outcome">Outcome</label>
              <select
                id="ingest-outcome"
                className="select"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value as Outcome)}
              >
                <option value="won">Closed Won</option>
                <option value="lost">Closed Lost</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ingest-acv">ACV (USD)</label>
              <input
                id="ingest-acv"
                type="number"
                min={0}
                step={1000}
                className="input mono"
                value={acv}
                onChange={(e) => setAcv(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="ingest-competitor">Primary Competitor</label>
              <select
                id="ingest-competitor"
                className="select"
                value={competitor}
                onChange={(e) => setCompetitor(e.target.value as Competitor)}
              >
                <option value="VeloStack">VeloStack</option>
                <option value="NexaCore">NexaCore</option>
                <option value="LegacySuite">LegacySuite</option>
                <option value="In-House">In-House</option>
              </select>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="ingest-persona">Primary Persona</label>
              <select
                id="ingest-persona"
                className="select"
                value={personaRole}
                onChange={(e) => setPersonaRole(e.target.value as PersonaRole)}
              >
                <option value="Economic Buyer">Economic Buyer</option>
                <option value="Champion">Champion</option>
                <option value="Technical Evaluator">Technical Evaluator</option>
                <option value="Procurement">Procurement</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ingest-rep">Account Executive</label>
              <input
                id="ingest-rep"
                className="input"
                value={repName}
                onChange={(e) => setRepName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="ingest-reason">CRM Loss Reason (if lost)</label>
              <input
                id="ingest-reason"
                className="input"
                disabled={outcome === 'won'}
                value={crmLossReason}
                onChange={(e) => setCrmLossReason(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="ingest-crm-note">CRM Opportunity Note *</label>
              <textarea
                id="ingest-crm-note"
                className="textarea"
                required
                placeholder="e.g., Lost on price after procurement asked for a 25% discount..."
                value={crmNote}
                onChange={(e) => setCrmNote(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="ingest-interview">Buyer Interview Excerpt (Optional)</label>
              <textarea
                id="ingest-interview"
                className="textarea"
                placeholder="e.g., Honestly price was fine — InfoSec blocked the deal without SOC2 Type II..."
                value={interviewExcerpt}
                onChange={(e) => setInterviewExcerpt(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={14} />
              Add Deal &amp; Extract Signals
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="text-h2">Batch JSON Import</h2>
            <p className="text-caption" style={{ margin: '2px 0 0' }}>
              Paste a JSON array of opportunity records to test multi-deal attribution &amp; contradiction detection.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setBatchText(SAMPLE_BATCH_JSON)}
          >
            Load Sample JSON
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <textarea
            className="textarea mono"
            style={{ minHeight: 150, fontSize: 12 }}
            placeholder='[{"accountName": "...", "industry": "SaaS", "outcome": "lost", "crmNote": "..."}]'
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
          />

          {batchFeedback && (
            <div
              className={`badge ${
                batchFeedback.kind === 'ok' ? 'badge-win' : 'badge-loss'
              }`}
              style={{ padding: '6px 10px', width: 'fit-content' }}
            >
              {batchFeedback.message}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!batchText.trim()}
              onClick={handleImportBatch}
            >
              <Upload size={14} />
              Run Batch Preview
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

