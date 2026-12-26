import { AlertTriangle, RotateCcw, Search, Sliders } from 'lucide-react';
import type {
  Competitor,
  FilterState,
  Industry,
  Outcome,
  PersonaRole,
  Segment,
} from '../types/domain';

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

const INDUSTRIES: Industry[] = ['FinTech', 'Healthcare IT', 'Manufacturing', 'SaaS'];
const SEGMENTS: Segment[] = ['Enterprise', 'Mid-Market', 'SMB'];
const OUTCOMES: Outcome[] = ['won', 'lost'];
const PERSONAS: PersonaRole[] = [
  'Economic Buyer',
  'Champion',
  'Technical Evaluator',
  'Procurement',
];
const COMPETITORS: Competitor[] = [
  'VeloStack',
  'NexaCore',
  'LegacySuite',
  'In-House',
];

export function FilterBar({ filters, onChange, onReset }: FilterBarProps) {
  const hasActiveFilters =
    filters.industries.length > 0 ||
    filters.segments.length > 0 ||
    filters.outcomes.length > 0 ||
    filters.personas.length > 0 ||
    filters.competitors.length > 0 ||
    filters.searchQuery.trim().length > 0 ||
    filters.contradictionsOnly ||
    filters.datePreset !== 'all';

  return (
    <section className="filter-well" aria-label="ICP filters">
      <div className="filter-grid">
        <div className="filter-field">
          <label htmlFor="filter-search">Keyword / Quote Search</label>
          <div style={{ position: 'relative' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 9,
                top: 9,
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              id="filter-search"
              type="text"
              className="input"
              placeholder="SOC2, NetSuite, account, ID..."
              value={filters.searchQuery}
              onChange={(e) =>
                onChange({ ...filters, searchQuery: e.target.value })
              }
              style={{ paddingLeft: 28 }}
            />
          </div>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-industry">Industry</label>
          <select
            id="filter-industry"
            className="select"
            value={filters.industries[0] ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                industries: e.target.value ? [e.target.value as Industry] : [],
              })
            }
          >
            <option value="">All Industries</option>
            {INDUSTRIES.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-segment">Segment</label>
          <select
            id="filter-segment"
            className="select"
            value={filters.segments[0] ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                segments: e.target.value ? [e.target.value as Segment] : [],
              })
            }
          >
            <option value="">All Segments</option>
            {SEGMENTS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-outcome">Outcome</label>
          <select
            id="filter-outcome"
            className="select"
            value={filters.outcomes[0] ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                outcomes: e.target.value ? [e.target.value as Outcome] : [],
              })
            }
          >
            <option value="">Won &amp; Lost</option>
            {OUTCOMES.map((v) => (
              <option key={v} value={v}>
                {v === 'won' ? 'Closed Won' : 'Closed Lost'}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-persona">Persona</label>
          <select
            id="filter-persona"
            className="select"
            value={filters.personas[0] ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                personas: e.target.value ? [e.target.value as PersonaRole] : [],
              })
            }
          >
            <option value="">All Personas</option>
            {PERSONAS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-competitor">Competitor</label>
          <select
            id="filter-competitor"
            className="select"
            value={filters.competitors[0] ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                competitors: e.target.value
                  ? [e.target.value as Competitor]
                  : [],
              })
            }
          >
            <option value="">All Competitors</option>
            {COMPETITORS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-actions-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`toggle-chip caution ${filters.lowSampleHighlight ? 'active' : ''}`}
            onClick={() =>
              onChange({
                ...filters,
                lowSampleHighlight: !filters.lowSampleHighlight,
              })
            }
          >
            <AlertTriangle size={12} />
            Low-Sample Guardrail (n &lt; {filters.minSampleWarningThreshold})
          </button>

          <button
            type="button"
            className={`toggle-chip ${filters.contradictionsOnly ? 'active' : ''}`}
            onClick={() =>
              onChange({
                ...filters,
                contradictionsOnly: !filters.contradictionsOnly,
              })
            }
          >
            <Sliders size={12} />
            Contradictions Only
          </button>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          <RotateCcw size={12} />
          Reset Filters
        </button>
      </div>
    </section>
  );
}

