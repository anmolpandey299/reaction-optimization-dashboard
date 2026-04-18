import { X, TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { Experiment } from "@/types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtLoading, fmtPct, fmtTemp, fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  experiments: Experiment[];          // 2 or 3, in order selected
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function CompareDrawer({ open, onOpenChange, experiments, onRemove, onClear }: Props) {
  if (experiments.length === 0) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <SheetTitle>Compare experiments</SheetTitle>
              <SheetDescription>
                Side-by-side view of {experiments.length} selected run
                {experiments.length > 1 ? "s" : ""}. Deltas are computed against the best-yielding
                run in the selection.
              </SheetDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClear} className="text-xs mr-6">
              Clear all
            </Button>
          </div>
        </SheetHeader>

        <div className="p-6 overflow-y-auto scroll-thin">
          <CompareGrid experiments={experiments} onRemove={onRemove} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

function CompareGrid({
  experiments,
  onRemove,
}: {
  experiments: Experiment[];
  onRemove: (id: string) => void;
}) {
  // Reference = highest-yielding experiment in selection
  const baseline = experiments.reduce((best, e) => (e.yieldPct > best.yieldPct ? e : best), experiments[0]!);

  const rows: { label: string; render: (e: Experiment) => React.ReactNode; diffFor?: "yield" | "impurity" | "temp" | "time" | "loading" }[] = [
    {
      label: "Status",
      render: (e) => <StatusBadge status={e.status} />,
    },
    {
      label: "Temperature",
      render: (e) => <span className="tabular">{fmtTemp(e.temperatureC)}</span>,
      diffFor: "temp",
    },
    {
      label: "Time",
      render: (e) => <span className="tabular">{fmtTime(e.timeH)}</span>,
      diffFor: "time",
    },
    {
      label: "Solvent",
      render: (e) => e.solvent,
    },
    {
      label: "Catalyst",
      render: (e) => <span className="font-mono text-[13px]">{e.catalyst}</span>,
    },
    {
      label: "Loading",
      render: (e) => <span className="tabular">{fmtLoading(e.catalystLoadingMolPct)}</span>,
      diffFor: "loading",
    },
    {
      label: "Yield",
      render: (e) => <span className="tabular font-semibold">{fmtPct(e.yieldPct, 0)}</span>,
      diffFor: "yield",
    },
    {
      label: "Impurity",
      render: (e) => <span className="tabular">{fmtPct(e.impurityPct, 1)}</span>,
      diffFor: "impurity",
    },
  ];

  const cols = experiments.length;
  const gridTemplate = `180px repeat(${cols}, minmax(0, 1fr))`;

  return (
    <div className="flex flex-col gap-6">
      {/* Header row: IDs + status + remove */}
      <div
        className="grid items-start gap-4 pb-3 border-b border-border"
        style={{ gridTemplateColumns: gridTemplate }}
      >
        <div />
        {experiments.map((e) => (
          <div key={e.id} className="flex flex-col gap-1.5 min-w-0 relative">
            <button
              className="absolute top-0 right-0 text-muted-foreground hover:text-foreground rounded p-1"
              onClick={() => onRemove(e.id)}
              aria-label={`Remove ${e.id}`}
              title={`Remove ${e.id}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-sm font-semibold text-foreground">{e.id}</span>
            {e.id === baseline.id && cols > 1 && (
              <span className="text-[10px] uppercase tracking-wider text-primary font-medium">
                Reference (highest yield)
              </span>
            )}
            <span className="text-[11px] text-muted-foreground truncate">
              {e.notes || "No notes"}
            </span>
          </div>
        ))}
      </div>

      {/* Attribute rows */}
      <div className="flex flex-col">
        {rows.map((row, idx) => (
          <div
            key={row.label}
            className={cn(
              "grid items-center gap-4 py-2.5",
              idx !== rows.length - 1 && "border-b border-border/50"
            )}
            style={{ gridTemplateColumns: gridTemplate }}
          >
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {row.label}
            </span>
            {experiments.map((e) => (
              <div key={e.id} className="flex items-center gap-2 min-w-0">
                <span className="text-[13px] text-foreground truncate">{row.render(e)}</span>
                {row.diffFor && e.id !== baseline.id && (
                  <DeltaIndicator experiment={e} baseline={baseline} which={row.diffFor} />
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Narrative summary */}
      <div className="rounded-md bg-muted/60 border border-border/60 p-3 mt-2">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
          At a glance
        </div>
        <p className="text-[12px] leading-relaxed text-foreground/80">
          {buildNarrative(experiments, baseline)}
        </p>
      </div>
    </div>
  );
}

function DeltaIndicator({
  experiment,
  baseline,
  which,
}: {
  experiment: Experiment;
  baseline: Experiment;
  which: "yield" | "impurity" | "temp" | "time" | "loading";
}) {
  let delta = 0;
  let unit = "";
  let betterIsHigher = false;

  switch (which) {
    case "yield":
      delta = experiment.yieldPct - baseline.yieldPct;
      unit = "pp";
      betterIsHigher = true;
      break;
    case "impurity":
      delta = experiment.impurityPct - baseline.impurityPct;
      unit = "pp";
      betterIsHigher = false;
      break;
    case "temp":
      delta = experiment.temperatureC - baseline.temperatureC;
      unit = "°C";
      break;
    case "time":
      delta = experiment.timeH - baseline.timeH;
      unit = "h";
      break;
    case "loading":
      delta = experiment.catalystLoadingMolPct - baseline.catalystLoadingMolPct;
      unit = " mol%";
      break;
  }

  if (Math.abs(delta) < 0.01) {
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground">
        <Minus className="h-2.5 w-2.5" />
        same
      </span>
    );
  }

  // For yield/impurity we color by "better"; for conditions we stay neutral.
  let toneClass = "text-muted-foreground";
  if (which === "yield" || which === "impurity") {
    const isBetter = betterIsHigher ? delta > 0 : delta < 0;
    toneClass = isBetter ? "text-[hsl(var(--success))]" : "text-[hsl(var(--danger))]";
  }

  const Icon = delta > 0 ? TrendingUp : TrendingDown;
  const sign = delta > 0 ? "+" : "";
  const shown = delta.toFixed(1);

  return (
    <span
      className={cn("inline-flex items-center gap-0.5 text-[10px] tabular font-medium", toneClass)}
    >
      <Icon className="h-2.5 w-2.5" strokeWidth={2.5} />
      {sign}
      {shown}
      {unit}
    </span>
  );
}

function buildNarrative(experiments: Experiment[], baseline: Experiment): string {
  if (experiments.length < 2) return "Add one or two more runs to compare against.";
  const others = experiments.filter((e) => e.id !== baseline.id);
  const parts: string[] = [];
  parts.push(
    `${baseline.id} leads with ${baseline.yieldPct.toFixed(0)}% yield at ${baseline.temperatureC}°C in ${baseline.solvent} (${baseline.catalyst}).`
  );
  for (const o of others) {
    const dy = o.yieldPct - baseline.yieldPct;
    const di = o.impurityPct - baseline.impurityPct;
    if (dy > -5 && di < -0.5) {
      parts.push(`${o.id} gives up only ${Math.abs(dy).toFixed(1)}pp yield but runs cleaner.`);
    } else if (dy < -10) {
      parts.push(`${o.id} trails by ${Math.abs(dy).toFixed(0)}pp yield.`);
    } else if (di > 3) {
      parts.push(`${o.id} carries noticeably more impurity (+${di.toFixed(1)}pp).`);
    } else {
      parts.push(`${o.id} is comparable (${dy >= 0 ? "+" : ""}${dy.toFixed(1)}pp yield).`);
    }
  }
  return parts.join(" ");
}
