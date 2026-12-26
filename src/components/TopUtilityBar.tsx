import {
  FileSpreadsheet,
  Monitor,
  Moon,
  Plus,
  Scale,
  Sun,
} from 'lucide-react';
import type { FilterState, ThemePreference } from '../types/domain';

interface TopUtilityBarProps {
  datePreset: FilterState['datePreset'];
  onDatePresetChange: (preset: FilterState['datePreset']) => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onOpenIngest: () => void;
  dealCount: number;
}

export function TopUtilityBar({
  datePreset,
  onDatePresetChange,
  theme,
  onThemeChange,
  onOpenIngest,
  dealCount,
}: TopUtilityBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand-mark" aria-hidden="true">
          <Scale size={16} strokeWidth={2} />
        </div>
        <span className="brand-title">
          ICP Win Loss &amp; Messaging Resonance Analyzer
        </span>
        <span className="workspace-tag">
          <FileSpreadsheet size={12} />
          Local Audit Desk · {dealCount} deals
        </span>
      </div>

      <div className="topbar-right">
        <label
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          className="text-caption"
        >
          <span style={{ whiteSpace: 'nowrap' }}>Period</span>
          <select
            className="select"
            aria-label="Date period preset"
            value={datePreset}
            onChange={(e) =>
              onDatePresetChange(e.target.value as FilterState['datePreset'])
            }
            style={{ width: 132, height: 28, fontSize: 12 }}
          >
            <option value="all">All Deals (FY26)</option>
            <option value="q4">Q4 2026</option>
            <option value="last_90">Last 90 Days</option>
            <option value="last_180">Last 180 Days</option>
          </select>
        </label>

        <div className="segmented" role="group" aria-label="Theme mode">
          <button
            type="button"
            className={`segmented-btn ${theme === 'light' ? 'active' : ''}`}
            onClick={() => onThemeChange('light')}
            title="Light mode"
            aria-pressed={theme === 'light'}
          >
            <Sun size={13} />
          </button>
          <button
            type="button"
            className={`segmented-btn ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => onThemeChange('dark')}
            title="Dark mode"
            aria-pressed={theme === 'dark'}
          >
            <Moon size={13} />
          </button>
          <button
            type="button"
            className={`segmented-btn ${theme === 'system' ? 'active' : ''}`}
            onClick={() => onThemeChange('system')}
            title="System theme"
            aria-pressed={theme === 'system'}
          >
            <Monitor size={13} />
          </button>
        </div>

        <button type="button" className="btn btn-primary btn-sm" onClick={onOpenIngest}>
          <Plus size={14} />
          Ingest Deals
        </button>
      </div>
    </header>
  );
}

