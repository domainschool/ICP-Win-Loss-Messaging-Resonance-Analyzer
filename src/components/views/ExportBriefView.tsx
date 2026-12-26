import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type {
  FilterState,
  ResonanceResult,
  SignalAttribution,
} from '../../types/domain';
import { buildJsonBrief, buildMarkdownBrief } from '../../lib/briefExporter';

interface ExportBriefViewProps {
  resonance: ResonanceResult;
  attributions: SignalAttribution[];
  filters: FilterState;
}

export function ExportBriefView({
  resonance,
  attributions,
  filters,
}: ExportBriefViewProps) {
  const [format, setFormat] = useState<'markdown' | 'json'>('markdown');
  const [copied, setCopied] = useState(false);

  const content = useMemo(
    () =>
      format === 'markdown'
        ? buildMarkdownBrief(resonance, attributions, filters)
        : buildJsonBrief(resonance, attributions, filters),
    [format, resonance, attributions, filters]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleDownload = () => {
    const ext = format === 'markdown' ? 'md' : 'json';
    const mime = format === 'markdown' ? 'text/markdown' : 'application/json';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `icp-resonance-brief-${new Date().toISOString().slice(0, 10)}.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="canvas-header">
        <div>
          <h1 className="text-h1">Export Brief</h1>
          <p className="text-caption" style={{ margin: '4px 0 0' }}>
            Citation-backed GTM brief reflecting your active ICP slice, Resonance Delta matrix, statistical caveats, and verbatim deal quotes.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div className="segmented" role="group" aria-label="Export format">
            <button
              type="button"
              className={`segmented-btn ${format === 'markdown' ? 'active' : ''}`}
              onClick={() => setFormat('markdown')}
            >
              Markdown
            </button>
            <button
              type="button"
              className={`segmented-btn ${format === 'json' ? 'active' : ''}`}
              onClick={() => setFormat('json')}
            >
              JSON
            </button>
          </div>

          <button type="button" className="btn btn-sm" onClick={handleCopy}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handleDownload}
          >
            <Download size={13} />
            Download .{format === 'markdown' ? 'md' : 'json'}
          </button>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <span className="text-micro-mono">
            {format === 'markdown' ? 'icp-resonance-brief.md' : 'icp-resonance-brief.json'}
          </span>
          <span className="text-caption mono">
            {resonance.summary.filteredCount} deals · {content.length.toLocaleString()} bytes
          </span>
        </div>
        <div className="panel-body">
          <pre className="brief-pre">{content}</pre>
        </div>
      </section>
    </div>
  );
}

