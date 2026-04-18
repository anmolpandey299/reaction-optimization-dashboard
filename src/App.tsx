import { useEffect, useMemo, useState } from "react";
import { GitCompare } from "lucide-react";
import { EXPERIMENTS } from "@/data/experiments";
import { RECOMMENDATIONS } from "@/data/recommendations";
import { MAX_SELECTED, useUrlState } from "@/lib/url-state";
import { Header } from "@/components/Header";
import { TableFilters } from "@/components/TableFilters";
import { ExperimentTable } from "@/components/ExperimentTable";
import { RecommendationPanel } from "@/components/RecommendationPanel";
import { YieldCharts } from "@/components/YieldCharts";
import { CompareDrawer } from "@/components/CompareDrawer";
import { EmptyState } from "@/components/states/EmptyState";
import { DashboardSkeleton } from "@/components/states/Skeleton";
import { Button } from "@/components/ui/button";

/**
 * Brief (documented in README) delay purely so the polished skeleton state
 * has a chance to be seen in the demo. Data is local & synchronous otherwise.
 */
const DEMO_LOAD_MS = 280;

export default function App() {
  const [loading, setLoading] = useState(true);
  const [urlState, urlActions] = useUrlState();
  const [compareOpen, setCompareOpen] = useState(false);
  const [hoveredNeighborIds, setHoveredNeighborIds] = useState<Set<string> | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), DEMO_LOAD_MS);
    return () => window.clearTimeout(t);
  }, []);

  // ---- Filter experiments based on URL state ----
  const filtered = useMemo(() => {
    const q = urlState.q.trim().toLowerCase();
    return EXPERIMENTS.filter((e) => {
      if (urlState.solvent !== "all" && e.solvent !== urlState.solvent) return false;
      if (urlState.catalyst !== "all" && e.catalyst !== urlState.catalyst) return false;
      if (urlState.status !== "all" && e.status !== urlState.status) return false;
      if (q) {
        const hay = `${e.id} ${e.notes ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [urlState]);

  // ---- Summary stats for header (always based on the full dataset) ----
  const summary = useMemo(() => {
    const best = EXPERIMENTS.reduce((b, e) => (e.yieldPct > b.yieldPct ? e : b), EXPERIMENTS[0]!);
    const strong = EXPERIMENTS.filter((e) => e.status === "strong" || e.status === "best").length;
    const risky = EXPERIMENTS.filter((e) => e.status === "risky").length;
    return {
      totalRuns: EXPERIMENTS.length,
      bestYield: best.yieldPct,
      bestRunId: best.id,
      strongCount: strong,
      riskyCount: risky,
    };
  }, []);

  // ---- Selection handling ----
  const selected = urlState.selected;
  const selectedExperiments = useMemo(
    () =>
      selected
        .map((id) => EXPERIMENTS.find((e) => e.id === id))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [selected]
  );

  const toggleSelect = (id: string) => {
    if (selected.includes(id)) {
      urlActions.setSelected(selected.filter((s) => s !== id));
    } else if (selected.length < MAX_SELECTED) {
      urlActions.setSelected([...selected, id]);
    }
  };

  const removeSelected = (id: string) => {
    urlActions.setSelected(selected.filter((s) => s !== id));
  };

  const clearSelected = () => {
    urlActions.setSelected([]);
    setCompareOpen(false);
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <Header {...summary} />

      <main className="mx-auto max-w-[1440px] px-6 py-5">
        <div className="grid grid-cols-12 gap-5">
          {/* LEFT: table + charts */}
          <section className="col-span-12 xl:col-span-8 flex flex-col gap-4">
            {/* Table panel */}
            <div className="rounded-lg border border-border bg-card overflow-hidden">
              <div className="p-3 border-b border-border">
                <TableFilters
                  state={urlState}
                  onQ={urlActions.setQ}
                  onSolvent={urlActions.setSolvent}
                  onCatalyst={urlActions.setCatalyst}
                  onStatus={urlActions.setStatus}
                  onClear={urlActions.clearFilters}
                  resultCount={filtered.length}
                  totalCount={EXPERIMENTS.length}
                />
              </div>

              {filtered.length === 0 ? (
                <EmptyState onClear={urlActions.clearFilters} />
              ) : (
                <ExperimentTable
                  rows={filtered}
                  selectedIds={selected}
                  onToggleSelect={toggleSelect}
                  maxSelected={MAX_SELECTED}
                  highlightedIds={hoveredNeighborIds ?? undefined}
                />
              )}

              {/* Selection strip */}
              {selected.length > 0 && (
                <div className="p-3 border-t border-border bg-muted/30 flex items-center gap-3">
                  <span className="text-[12px] text-muted-foreground">
                    <span className="font-medium text-foreground tabular">{selected.length}</span> of {MAX_SELECTED} selected
                  </span>
                  <div className="flex items-center gap-1.5">
                    {selected.map((id) => (
                      <span
                        key={id}
                        className="font-mono text-[11px] bg-accent text-accent-foreground px-1.5 py-0.5 rounded border border-primary/20"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                  {selected.length >= MAX_SELECTED && (
                    <span className="text-[11px] text-muted-foreground italic">
                      Max {MAX_SELECTED} — deselect one to compare a different run.
                    </span>
                  )}
                  <div className="ml-auto flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={clearSelected} className="h-7 text-xs">
                      Clear
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setCompareOpen(true)}
                      disabled={selected.length < 2}
                      className="h-7 text-xs gap-1"
                    >
                      <GitCompare className="h-3 w-3" />
                      Compare
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Charts */}
            <YieldCharts
              experiments={EXPERIMENTS}
              recommendations={RECOMMENDATIONS}
              highlightedIds={hoveredNeighborIds ?? undefined}
            />
          </section>

          {/* RIGHT: recommendations */}
          <section className="col-span-12 xl:col-span-4">
            <RecommendationPanel
              recommendations={RECOMMENDATIONS}
              onHoverNeighbors={setHoveredNeighborIds}
            />
          </section>
        </div>
      </main>

      <CompareDrawer
        open={compareOpen}
        onOpenChange={setCompareOpen}
        experiments={selectedExperiments}
        onRemove={removeSelected}
        onClear={clearSelected}
      />
    </div>
  );
}
