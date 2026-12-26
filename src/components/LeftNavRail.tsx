import {
  AlertCircle,
  BookOpen,
  Download,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import type { NavView } from '../types/domain';

interface LeftNavRailProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  pendingAuditCount: number;
  onResetDemoData: () => void;
}

const NAV_ITEMS: { id: NavView; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview Matrix', icon: LayoutGrid },
  { id: 'ingest', label: 'Ingest & Stream', icon: Upload },
  { id: 'audit', label: 'Audit Queue', icon: AlertCircle },
  { id: 'taxonomy', label: 'Taxonomy & Rules', icon: SlidersHorizontal },
  { id: 'export', label: 'Export Brief', icon: Download },
  { id: 'about', label: 'About & Guide', icon: BookOpen },
];

export function LeftNavRail({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  pendingAuditCount,
  onResetDemoData,
}: LeftNavRailProps) {
  return (
    <aside
      className={`nav-rail ${collapsed ? 'collapsed' : ''}`}
      aria-label="Workspace navigation"
    >
      <nav className="nav-list">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectView(item.id)}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="nav-item-main">
                <Icon size={16} strokeWidth={isActive ? 2.2 : 1.8} />
                {!collapsed && <span>{item.label}</span>}
              </span>
              {!collapsed && item.id === 'audit' && pendingAuditCount > 0 && (
                <span className="nav-badge">{pendingAuditCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="nav-rail-footer">
        <button
          type="button"
          className="nav-item"
          onClick={onResetDemoData}
          title="Reset demo dataset and local edits"
        >
          <span className="nav-item-main">
            <RotateCcw size={15} />
            {!collapsed && <span>Reset Demo Data</span>}
          </span>
        </button>

        <button
          type="button"
          className="nav-item"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span className="nav-item-main">
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            {!collapsed && <span>Collapse Rail</span>}
          </span>
        </button>
      </div>
    </aside>
  );
}

