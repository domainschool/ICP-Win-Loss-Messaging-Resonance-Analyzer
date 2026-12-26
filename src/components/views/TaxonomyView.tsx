import { AlertTriangle, SlidersHorizontal } from 'lucide-react';
import type {
  FilterState,
  MessagingPillar,
  PersonaRole,
} from '../../types/domain';

interface TaxonomyViewProps {
  pillars: MessagingPillar[];
  filters: FilterState;
  onUpdatePillar: (
    pillarId: string,
    updates: Partial<
      Pick<MessagingPillar, 'name' | 'description' | 'weight' | 'targetPersona'>
    >
  ) => void;
  onUpdateFilters: (next: FilterState) => void;
  lostInterviewCoveragePct: number;
}

const PERSONAS: PersonaRole[] = [
  'Economic Buyer',
  'Champion',
  'Technical Evaluator',
  'Procurement',
];

export function TaxonomyView({
  pillars,
  filters,
  onUpdatePillar,
  onUpdateFilters,
  lostInterviewCoveragePct,
}: TaxonomyViewProps) {
  const survivorshipTriggered =
    lostInterviewCoveragePct < filters.survivorshipBiasThreshold;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="canvas-header">
        <div>
          <h1 className="text-h1">Taxonomy &amp; Rules</h1>
          <p className="text-caption" style={{ margin: '4px 0 0' }}>
            Rename canonical messaging pillars, test weight sensitivity in a local sandbox, and configure bias guardrail thresholds.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SlidersHorizontal size={15} />
            <h2 className="text-h2">Statistical Guardrail Thresholds</h2>
          </div>
          {survivorshipTriggered && (
            <span className="badge badge-caution">
              <AlertTriangle size={11} />
              Lost Coverage ({lostInterviewCoveragePct.toFixed(1)}%) Below Threshold
            </span>
          )}
        </div>

        <div className="panel-body form-grid-2">
          <div className="form-field">
            <label htmlFor="rule-min-sample">
              Low-Sample Warning Threshold (min deals per pillar):{' '}
              <strong className="mono">n &lt; {filters.minSampleWarningThreshold}</strong>
            </label>
            <input
              id="rule-min-sample"
              type="range"
              min={3}
              max={15}
              step={1}
              value={filters.minSampleWarningThreshold}
              onChange={(e) =>
                onUpdateFilters({
                  ...filters,
                  minSampleWarningThreshold: Number(e.target.value),
                })
              }
            />
            <span className="text-caption">
              Highlights pillars in the Resonance Delta Matrix whose filtered deal count falls below this floor.
            </span>
          </div>

          <div className="form-field">
            <label htmlFor="rule-survivorship">
              Survivorship Bias Warning Threshold (closed-lost interview coverage):{' '}
              <strong className="mono">{filters.survivorshipBiasThreshold}%</strong>
            </label>
            <input
              id="rule-survivorship"
              type="range"
              min={10}
              max={80}
              step={5}
              value={filters.survivorshipBiasThreshold}
              onChange={(e) =>
                onUpdateFilters({
                  ...filters,
                  survivorshipBiasThreshold: Number(e.target.value),
                })
              }
            />
            <span className="text-caption">
              Current closed-lost interview coverage:{' '}
              <strong className="mono">{lostInterviewCoveragePct.toFixed(1)}%</strong>.
            </span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2 className="text-h2">Canonical Messaging Pillars ({pillars.length})</h2>
          <span className="text-caption">Edits update matrix sorting &amp; exports live</span>
        </div>

        <div className="table-scroll">
          <table className="ledger-table">
            <thead>
              <tr>
                <th style={{ minWidth: 200 }}>Pillar Name</th>
                <th style={{ minWidth: 165 }}>Target Persona</th>
                <th style={{ minWidth: 260 }}>Definition</th>
                <th style={{ minWidth: 160 }}>Sandbox Weight</th>
              </tr>
            </thead>
            <tbody>
              {pillars.map((pillar) => (
                <tr key={pillar.id} style={{ cursor: 'default' }}>
                  <td>
                    <input
                      className="input"
                      aria-label={`Name for ${pillar.id}`}
                      value={pillar.name}
                      onChange={(e) =>
                        onUpdatePillar(pillar.id, { name: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <select
                      className="select"
                      aria-label={`Target persona for ${pillar.name}`}
                      value={pillar.targetPersona}
                      onChange={(e) =>
                        onUpdatePillar(pillar.id, {
                          targetPersona: e.target.value as PersonaRole,
                        })
                      }
                    >
                      {PERSONAS.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      className="input"
                      aria-label={`Description for ${pillar.name}`}
                      value={pillar.description}
                      onChange={(e) =>
                        onUpdatePillar(pillar.id, { description: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="range"
                        min={0.5}
                        max={2}
                        step={0.1}
                        aria-label={`Weight for ${pillar.name}`}
                        value={pillar.weight}
                        onChange={(e) =>
                          onUpdatePillar(pillar.id, {
                            weight: Number(e.target.value),
                          })
                        }
                        style={{ width: 92 }}
                      />
                      <span className="text-micro-mono" style={{ minWidth: 36 }}>
                        {pillar.weight.toFixed(1)}x
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

