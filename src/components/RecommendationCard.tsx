import { TrendingUp, ShieldCheck, Compass, Info } from "lucide-react";
import type { Recommendation, RecommendationKind } from "@/types";
import { Badge } from "@/components/ui/badge";
import { fmtLoading, fmtTemp, fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const KIND_META: Record<
  RecommendationKind,
  { label: string; tone: "success" | "primary" | "warning"; icon: typeof ShieldCheck; description: string }
> = {
  safe: {
    label: "Safe replicate",
    tone: "success",
    icon: ShieldCheck,
    description: "High confidence — exploits a known good region.",
  },
  "high-upside": {
    label: "High upside",
    tone: "primary",
    icon: TrendingUp,
    description: "Promising but uncertain — could exceed current best.",
  },
  underexplored: {
    label: "Underexplored",
    tone: "warning",
    icon: Compass,
    description: "Fills a gap in condition space.",
  },
};

interface Props {
  rec: Recommendation;
  /** Called on hover or focus — highlight this recommendation's neighbor experiments. */
  onHighlight: (neighborIds: string[] | null) => void;
}

export function RecommendationCard({ rec, onHighlight }: Props) {
  const meta = KIND_META[rec.kind];
  const Icon = meta.icon;

  const lo = Math.max(0, rec.predictedYieldPct - rec.uncertaintyPct);
  const hi = Math.min(100, rec.predictedYieldPct + rec.uncertaintyPct);

  return (
    // A focusable container: hovering or tabbing here highlights the evidence.
    // We use <button> for native keyboard focus + activation, but the card has
    // no toggled state — there's nothing to "click to save". Hover/focus is the
    // entire interaction model, which is why there's no aria-pressed.
    <button
      type="button"
      aria-label={`${meta.label}: ${rec.predictedYieldPct}% predicted yield, ± ${rec.uncertaintyPct}%. ${rec.rationale}`}
      onMouseEnter={() => onHighlight(rec.neighborIds)}
      onMouseLeave={() => onHighlight(null)}
      onFocus={() => onHighlight(rec.neighborIds)}
      onBlur={() => onHighlight(null)}
      className={cn(
        "group rounded-lg border border-border bg-card p-3.5 text-left transition-all w-full",
        "hover:border-primary/30 hover:shadow-sm",
        "focus:outline-none focus-visible:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
      )}
    >
      {/* Header row: kind badge, score */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <Badge variant={meta.tone} className="gap-1">
          <Icon className="h-3 w-3" strokeWidth={2.5} />
          {meta.label}
        </Badge>
        <div className="flex items-baseline gap-1">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Score</span>
          <span className="text-sm font-semibold tabular text-foreground">{rec.recommendationScore}</span>
        </div>
      </div>

      {/* Proposed conditions */}
      <div className="grid grid-cols-4 gap-2 mb-3 py-2 border-y border-border/60">
        <ConditionCell label="Temp" value={fmtTemp(rec.temperatureC)} />
        <ConditionCell label="Time" value={fmtTime(rec.timeH)} />
        <ConditionCell label="Solvent" value={rec.solvent} />
        <ConditionCell label="Catalyst" value={rec.catalyst} mono />
      </div>
      <div className="mb-3 -mt-1 text-[11px] text-muted-foreground">
        <span className="font-mono">{fmtLoading(rec.catalystLoadingMolPct)}</span> loading
      </div>

      {/* Predicted yield with uncertainty band */}
      <div className="mb-3">
        <div className="flex items-baseline justify-between mb-1">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Predicted yield
          </span>
          <div className="tabular text-[12px]">
            <span className="text-foreground font-semibold text-base">
              {rec.predictedYieldPct}%
            </span>
            <span className="text-muted-foreground ml-1.5">
              ± {rec.uncertaintyPct}%
            </span>
          </div>
        </div>
        <UncertaintyBand lo={lo} hi={hi} center={rec.predictedYieldPct} />
      </div>

      {/* Rationale */}
      <p className="text-[12px] leading-[1.55] text-foreground/80 mb-2.5">
        <Info className="inline h-3 w-3 -mt-0.5 mr-1 text-muted-foreground" />
        {rec.rationale}
      </p>

      {/* Evidence */}
      <div className="flex items-center text-[11px]">
        <div className="flex items-center gap-1 text-muted-foreground flex-wrap">
          <span>Draws on:</span>
          {rec.neighborIds.map((id) => (
            <span
              key={id}
              className="font-mono text-foreground/70 bg-muted px-1 py-0.5 rounded border border-border/50"
            >
              {id}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

function ConditionCell({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-[12px] font-medium text-foreground truncate tabular",
          mono && "font-mono"
        )}
      >
        {value}
      </span>
    </div>
  );
}

/** Compact uncertainty band visualization — shows the [lo, hi] range on a 0–100 scale. */
function UncertaintyBand({ lo, hi, center }: { lo: number; hi: number; center: number }) {
  return (
    <div className="relative h-2 rounded-full bg-muted overflow-hidden">
      {/* Uncertainty band */}
      <div
        className="absolute top-0 bottom-0 bg-primary/25"
        style={{ left: `${lo}%`, width: `${hi - lo}%` }}
      />
      {/* Center point */}
      <div
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-2.5 w-[3px] rounded-sm bg-primary"
        style={{ left: `${center}%` }}
      />
    </div>
  );
}
