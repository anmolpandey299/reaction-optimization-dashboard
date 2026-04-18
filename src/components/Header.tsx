import { useState } from "react";
import { Atom, Check, Share2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Stat {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "primary" | "success" | "warning";
}

function StatItem({ stat }: { stat: Stat }) {
  const toneClass =
    stat.tone === "primary"
      ? "text-primary"
      : stat.tone === "success"
        ? "text-[hsl(var(--success))]"
        : stat.tone === "warning"
          ? "text-[hsl(var(--warning))]"
          : "text-foreground";
  return (
    <div className="flex flex-col">
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {stat.label}
      </span>
      <span className={cn("text-lg font-semibold tabular leading-tight", toneClass)}>
        {stat.value}
      </span>
      {stat.hint && (
        <span className="text-[11px] text-muted-foreground mt-0.5">{stat.hint}</span>
      )}
    </div>
  );
}

export interface HeaderProps {
  totalRuns: number;
  bestYield: number;
  bestRunId: string;
  strongCount: number;
  riskyCount: number;
}

export function Header({ totalRuns, bestYield, bestRunId, strongCount, riskyCount }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto max-w-[1440px] px-6 py-4">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">
              <Atom className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[15px] font-semibold tracking-tight text-foreground">
                  Experiment Recommendation Dashboard
                </h1>
                <span className="text-[10px] font-mono text-muted-foreground bg-muted border border-border rounded px-1.5 py-0.5">
                  CAMPAIGN · Buchwald–Hartwig · C–N coupling
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Review completed runs, compare outcomes, and pick the most promising next experiments.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ShareButton />
            <Button size="sm" disabled title="Demo — no backend">
              <Sparkles className="h-3.5 w-3.5" />
              Queue experiment
            </Button>
          </div>
        </div>

        {/* Summary stats strip */}
        <div className="mt-4 grid grid-cols-4 gap-6 pt-3 border-t border-border/60">
          <StatItem stat={{ label: "Total runs", value: totalRuns.toString() }} />
          <StatItem
            stat={{
              label: "Best yield",
              value: `${bestYield.toFixed(0)}%`,
              hint: bestRunId,
              tone: "primary",
            }}
          />
          <StatItem
            stat={{
              label: "Strong / best runs",
              value: strongCount.toString(),
              hint: "yield ≥ 77%, impurity < 3.5%",
              tone: "success",
            }}
          />
          <StatItem
            stat={{
              label: "Risky runs",
              value: riskyCount.toString(),
              hint: "typically > 120 °C",
              tone: "warning",
            }}
          />
        </div>
      </div>
    </header>
  );
}

type ShareState = "idle" | "copied" | "error";

/**
 * Share button with real feedback.
 *
 * Uses the async Clipboard API when available (requires a secure context),
 * falls back to the legacy execCommand path otherwise. Always surfaces a
 * visible success or failure state for ~1.8s so the user knows what happened.
 */
function ShareButton() {
  const [state, setState] = useState<ShareState>("idle");

  async function copy() {
    const url = window.location.href;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      } else {
        ok = legacyCopy(url);
      }
    } catch {
      ok = legacyCopy(url);
    }
    setState(ok ? "copied" : "error");
    window.setTimeout(() => setState("idle"), 1800);
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={copy}
      title="Copy link to this view"
      aria-live="polite"
      className={cn(
        state === "copied" && "border-[hsl(var(--success)/0.4)] text-[hsl(var(--success))]",
        state === "error" && "border-[hsl(var(--danger)/0.4)] text-[hsl(var(--danger))]"
      )}
    >
      {state === "copied" ? (
        <>
          <Check className="h-3.5 w-3.5" />
          Link copied
        </>
      ) : state === "error" ? (
        <>
          <Share2 className="h-3.5 w-3.5" />
          Copy failed
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          Share view
        </>
      )}
    </Button>
  );
}

/** Legacy fallback for non-secure contexts where navigator.clipboard is unavailable. */
function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
