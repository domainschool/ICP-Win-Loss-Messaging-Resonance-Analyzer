import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: '48px 24px',
            maxWidth: 560,
            margin: '48px auto',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 'var(--radius-panel)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--signal-loss)' }}>
            <AlertTriangle size={18} />
            <h2 className="text-h2">Evidence Audit Desk encountered an error</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0 16px' }}>
            {this.state.message}
          </p>
          <button type="button" className="btn btn-primary" onClick={this.handleReset}>
            <RotateCcw size={14} />
            Reload Workspace View
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

