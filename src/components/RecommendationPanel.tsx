import { Sparkles } from "lucide-react";
import type { Recommendation } from "@/types";
import { RecommendationCard } from "@/components/RecommendationCard";

interface Props {
  recommendations: Recommendation[];
  onHoverNeighbors: (ids: Set<string> | null) => void;
}

export function RecommendationPanel({ recommendations, onHoverNeighbors }: Props) {
  // Pre-sort: highest score first
  const sorted = [...recommendations].sort(
    (a, b) => b.recommendationScore - a.recommendationScore
  );

  return (
    <aside className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" strokeWidth={2.5} />
            <h2 className="text-[13px] font-semibold tracking-tight text-foreground">
              Recommended next experiments
            </h2>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
            Ranked by a transparent heuristic that balances expected yield, impurity risk,
            and underexplored condition space. Hover or tab through a card to highlight its
            evidence in the table and charts.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {sorted.map((rec) => (
          <RecommendationCard
            key={rec.id}
            rec={rec}
            onHighlight={(ids) => onHoverNeighbors(ids ? new Set(ids) : null)}
          />
        ))}
      </div>

      <div className="mt-2 pt-3 border-t border-border/60">
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          <span className="font-medium text-foreground/80">How this works:</span>{" "}
          Candidates are hand-picked from three strategies — exploit the current sweet spot,
          push into high-upside regions, and probe under-sampled catalyst/loading combinations.
          Uncertainty bands widen where neighbor runs are sparse.
        </p>
      </div>
    </aside>
  );
}
