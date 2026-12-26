import { useState } from 'react';
import { TopUtilityBar } from './components/TopUtilityBar';
import { LeftNavRail } from './components/LeftNavRail';
import { GuardrailRail } from './components/GuardrailRail';
import { KpiStrip } from './components/KpiStrip';
import { FilterBar } from './components/FilterBar';
import { ResonanceMatrix } from './components/ResonanceMatrix';
import { DealLedgerTable } from './components/DealLedgerTable';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { IngestView } from './components/views/IngestView';
import { AuditQueueView } from './components/views/AuditQueueView';
import { TaxonomyView } from './components/views/TaxonomyView';
import { ExportBriefView } from './components/views/ExportBriefView';
import { AboutView } from './components/views/AboutView';
import { useTheme } from './hooks/useTheme';
import { useWorkspaceState } from './hooks/useWorkspaceState';
import type { DrawerContext, NavView } from './types/domain';

export function App() {
  const { theme, setTheme } = useTheme();
  const {
    deals,
    pillars,
    attributions,
    filters,
    setFilters,
    resetFilters,
    resonance,
    addDeal,
    addBatchDeals,
    resolveAttribution,
    updatePillar,
    resetDemoData,
  } = useWorkspaceState();

  const [activeView, setActiveView] = useState<NavView>('overview');
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [drawer, setDrawer] = useState<DrawerContext>(null);

  const openDealDrawer = (dealId: string) => setDrawer({ kind: 'deal', dealId });
  const openPillarDrawer = (pillarId: string) =>
    setDrawer({ kind: 'pillar', pillarId });

  return (
    <div className="app-shell">
      <TopUtilityBar
        datePreset={filters.datePreset}
        onDatePresetChange={(datePreset) =>
          setFilters((prev) => ({ ...prev, datePreset }))
        }
        theme={theme}
        onThemeChange={setTheme}
        onOpenIngest={() => setActiveView('ingest')}
        dealCount={deals.length}
      />

      <div className="workspace-body">
        <LeftNavRail
          activeView={activeView}
          onSelectView={setActiveView}
          collapsed={navCollapsed}
          onToggleCollapse={() => setNavCollapsed((prev) => !prev)}
          pendingAuditCount={resonance.summary.pendingAuditCount}
          onResetDemoData={() => {
            resetDemoData();
            setDrawer(null);
            setActiveView('overview');
          }}
        />

        <main className="main-canvas">
          {activeView === 'overview' && (
            <>
              <div className="canvas-header">
                <div>
                  <h1 className="text-h1">Messaging Resonance Audit</h1>
                  <p className="text-caption" style={{ margin: '4px 0 0' }}>
                    Deterministic win/loss ledger anchored to deal IDs, buyer transcripts, and statistical confidence guardrails.
                  </p>
                </div>
              </div>

              <FilterBar
                filters={filters}
                onChange={setFilters}
                onReset={resetFilters}
              />

              <GuardrailRail
                summary={resonance.summary}
                minSampleThreshold={filters.minSampleWarningThreshold}
                survivorshipThreshold={filters.survivorshipBiasThreshold}
                onOpenAuditQueue={() => setActiveView('audit')}
                onToggleContradictionsOnly={() =>
                  setFilters((prev) => ({
                    ...prev,
                    contradictionsOnly: !prev.contradictionsOnly,
                  }))
                }
                contradictionsOnly={filters.contradictionsOnly}
              />

              <KpiStrip
                summary={resonance.summary}
                onInspectPillar={openPillarDrawer}
              />

              <ResonanceMatrix
                rows={resonance.pillarRows}
                selectedPillarId={drawer?.kind === 'pillar' ? drawer.pillarId : null}
                lowSampleHighlight={filters.lowSampleHighlight}
                minSampleThreshold={filters.minSampleWarningThreshold}
                onSelectPillar={openPillarDrawer}
              />

              <DealLedgerTable
                deals={resonance.filteredDeals}
                attributions={attributions}
                selectedDealId={drawer?.kind === 'deal' ? drawer.dealId : null}
                onSelectDeal={openDealDrawer}
              />
            </>
          )}

          {activeView === 'ingest' && (
            <IngestView
              onAddDeal={addDeal}
              onAddBatchDeals={addBatchDeals}
              onInspectDeal={openDealDrawer}
            />
          )}

          {activeView === 'audit' && (
            <AuditQueueView
              deals={deals}
              pillars={pillars}
              attributions={attributions}
              onResolve={resolveAttribution}
              onInspectDeal={openDealDrawer}
            />
          )}

          {activeView === 'taxonomy' && (
            <TaxonomyView
              pillars={pillars}
              filters={filters}
              onUpdatePillar={updatePillar}
              onUpdateFilters={setFilters}
              lostInterviewCoveragePct={resonance.summary.lostInterviewCoveragePct}
            />
          )}

          {activeView === 'export' && (
            <ExportBriefView
              resonance={resonance}
              attributions={attributions}
              filters={filters}
            />
          )}

          {activeView === 'about' && <AboutView />}
        </main>
      </div>

      <EvidenceDrawer
        context={drawer}
        deals={deals}
        pillars={pillars}
        pillarRows={resonance.pillarRows}
        attributions={attributions}
        onClose={() => setDrawer(null)}
        onSelectDeal={openDealDrawer}
        onResolveAttribution={resolveAttribution}
      />
    </div>
  );
}

