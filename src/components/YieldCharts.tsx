import { useMemo } from "react";
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import type { Experiment, Recommendation, RunStatus } from "@/types";
import { fmtLoading, fmtTemp, fmtTime } from "@/lib/format";

interface Props {
  experiments: Experiment[];
  recommendations: Recommendation[];
  highlightedIds?: Set<string>;
}

// Deliberately calm. Uses only the semantic tokens we've already committed to.
const STATUS_COLOR: Record<RunStatus, string> = {
  best: "hsl(232 62% 52%)",     // primary
  strong: "hsl(158 64% 38%)",   // success
  nominal: "hsl(220 8% 55%)",   // muted
  risky: "hsl(35 92% 45%)",     // warning
  failed: "hsl(0 72% 51%)",     // danger
};

interface Point {
  id: string;
  x: number;
  y: number;
  status: RunStatus;
  solvent: string;
  catalyst: string;
  loading: number;
  impurity: number;
  temperatureC: number;
  timeH: number;
  isRec?: boolean;
  kind?: Recommendation["kind"];
  uncertaintyPct?: number;
}

export function YieldCharts({ experiments, recommendations, highlightedIds }: Props) {
  const tempPoints: Point[] = useMemo(
    () =>
      experiments.map((e) => ({
        id: e.id,
        x: e.temperatureC,
        y: e.yieldPct,
        status: e.status,
        solvent: e.solvent,
        catalyst: e.catalyst,
        loading: e.catalystLoadingMolPct,
        impurity: e.impurityPct,
        temperatureC: e.temperatureC,
        timeH: e.timeH,
      })),
    [experiments]
  );

  const timePoints: Point[] = useMemo(
    () =>
      experiments.map((e) => ({
        id: e.id,
        x: e.timeH,
        y: e.yieldPct,
        status: e.status,
        solvent: e.solvent,
        catalyst: e.catalyst,
        loading: e.catalystLoadingMolPct,
        impurity: e.impurityPct,
        temperatureC: e.temperatureC,
        timeH: e.timeH,
      })),
    [experiments]
  );

  const recTempPoints: Point[] = useMemo(
    () =>
      recommendations.map((r) => ({
        id: r.id,
        x: r.temperatureC,
        y: r.predictedYieldPct,
        status: "best",
        solvent: r.solvent,
        catalyst: r.catalyst,
        loading: r.catalystLoadingMolPct,
        impurity: 0,
        temperatureC: r.temperatureC,
        timeH: r.timeH,
        isRec: true,
        kind: r.kind,
        uncertaintyPct: r.uncertaintyPct,
      })),
    [recommendations]
  );

  const recTimePoints: Point[] = useMemo(
    () =>
      recommendations.map((r) => ({
        id: r.id,
        x: r.timeH,
        y: r.predictedYieldPct,
        status: "best",
        solvent: r.solvent,
        catalyst: r.catalyst,
        loading: r.catalystLoadingMolPct,
        impurity: 0,
        temperatureC: r.temperatureC,
        timeH: r.timeH,
        isRec: true,
        kind: r.kind,
        uncertaintyPct: r.uncertaintyPct,
      })),
    [recommendations]
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <ChartFrame
        title="Yield vs. temperature"
        subtitle="Each point is a completed run. Diamonds show recommended next experiments."
      >
        <ResponsiveContainer width="100%" height={240}>
          <ScatterChart margin={{ top: 8, right: 12, bottom: 24, left: 4 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 3" vertical={false} />
            <XAxis
              type="number"
              dataKey="x"
              name="Temperature"
              domain={[40, 150]}
              ticks={[50, 70, 90, 110, 130, 150]}
              tickFormatter={(v) => `${v}°`}
              stroke="hsl(var(--muted-foreground))"
              tick={{ fontSize: 11 }}
              tickLine={false}
              label={{
                value: "Temperature (°C)",
                position: "insideBottom",
                offset: -12,
                fontSize: 11,
                fill: "hsl(var(--muted-foreground))",
              }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="Yield"
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(v) => `${v}%`}
              stroke="hsl(var(--muted-foreground))"
              tick={{ fontSize: 11 }}
              tickLine={false}
              width={38}
            />
            <ZAxis range={[40, 60]} />
            <Tooltip content={<PointTooltip />} cursor={{ strokeDasharray: "3 3" }} />
            <Scatter
              name="Runs"
              data={tempPoints}
              shape={(props: unknown) => (
                <RunDot {...(props as DotProps)} highlightedIds={highlightedIds} />
              )}
            />
            <Scatter
              name="Recommendations"
              data={recTempPoints}
              shape={(props: unknown) => <RecDiamond {...(props as DotProps)} />}
            />
          </ScatterChart>
        </ResponsiveContainer>
        <Legend />
      </ChartFrame>

      <ChartFrame
        title="Yield vs. time"
        subtitle="Longer runs generally improve yield up to ~10h, then plateau."
      >
        <ResponsiveContainer width="100%" height={240}>
          <ScatterChart margin={{ top: 8, right: 12, bottom: 24, left: 4 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 3" vertical={false} />
            <XAxis
              type="number"
              dataKey="x"
              name="Time"
              domain={[0, 20]}
              ticks={[0, 4, 8, 12, 16, 20]}
              tickFormatter={(v) => `${v}h`}
              stroke="hsl(var(--muted-foreground))"
              tick={{ fontSize: 11 }}
              tickLine={false}
              label={{
                value: "Time (hours)",
                position: "insideBottom",
                offset: -12,
                fontSize: 11,
                fill: "hsl(var(--muted-foreground))",
              }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="Yield"
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(v) => `${v}%`}
              stroke="hsl(var(--muted-foreground))"
              tick={{ fontSize: 11 }}
              tickLine={false}
              width={38}
            />
            <ZAxis range={[40, 60]} />
            <Tooltip content={<PointTooltip />} cursor={{ strokeDasharray: "3 3" }} />
            <Scatter
              name="Runs"
              data={timePoints}
              shape={(props: unknown) => (
                <RunDot {...(props as DotProps)} highlightedIds={highlightedIds} />
              )}
            />
            <Scatter
              name="Recommendations"
              data={recTimePoints}
              shape={(props: unknown) => <RecDiamond {...(props as DotProps)} />}
            />
          </ScatterChart>
        </ResponsiveContainer>
        <Legend />
      </ChartFrame>
    </div>
  );
}

function ChartFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3">
        <h3 className="text-[13px] font-semibold text-foreground tracking-tight">{title}</h3>
        <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function Legend() {
  const items: { color: string; label: string }[] = [
    { color: STATUS_COLOR.best, label: "Best" },
    { color: STATUS_COLOR.strong, label: "Strong" },
    { color: STATUS_COLOR.nominal, label: "Nominal" },
    { color: STATUS_COLOR.risky, label: "Risky" },
    { color: STATUS_COLOR.failed, label: "Failed" },
  ];
  return (
    <div className="flex items-center gap-4 mt-2 pt-2 border-t border-border/60 flex-wrap">
      {items.map((i) => (
        <span
          key={i.label}
          className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
        >
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: i.color }} />
          {i.label}
        </span>
      ))}
      <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground ml-auto">
        <svg width="10" height="10" viewBox="0 0 10 10">
          <rect x="1" y="1" width="8" height="8" transform="rotate(45 5 5)" fill="hsl(var(--primary))" />
        </svg>
        Recommendation
      </span>
    </div>
  );
}

interface DotProps {
  cx?: number;
  cy?: number;
  payload?: Point;
}

function RunDot({ cx, cy, payload, highlightedIds }: DotProps & { highlightedIds?: Set<string> }) {
  if (cx == null || cy == null || !payload) return null;
  const isHighlighted = highlightedIds?.has(payload.id);
  const isBest = payload.status === "best";
  const color = STATUS_COLOR[payload.status];
  const r = isBest ? 5 : isHighlighted ? 5 : 3.5;
  const strokeWidth = isHighlighted || isBest ? 1.5 : 0;
  const opacity = highlightedIds && !isHighlighted && !isBest ? 0.35 : 1;
  return (
    <g opacity={opacity}>
      {isHighlighted && (
        <circle cx={cx} cy={cy} r={r + 4} fill="none" stroke="hsl(var(--primary))" strokeWidth={1} opacity={0.4} />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={color}
        fillOpacity={isBest ? 1 : 0.85}
        stroke={isBest ? "hsl(var(--background))" : "hsl(var(--card))"}
        strokeWidth={strokeWidth}
      />
    </g>
  );
}

function RecDiamond({ cx, cy, payload }: DotProps) {
  if (cx == null || cy == null || !payload) return null;
  const size = 7;
  return (
    <g>
      <rect
        x={cx - size / 2}
        y={cy - size / 2}
        width={size}
        height={size}
        transform={`rotate(45 ${cx} ${cy})`}
        fill="hsl(var(--primary))"
        stroke="hsl(var(--background))"
        strokeWidth={1.5}
      />
    </g>
  );
}

interface TooltipPayload {
  active?: boolean;
  payload?: Array<{ payload: Point }>;
}

function PointTooltip({ active, payload }: TooltipPayload) {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload;
  if (!p) return null;
  return (
    <div className="rounded-md border border-border bg-card shadow-md px-3 py-2 text-[11px] min-w-[180px]">
      <div className="flex items-center justify-between gap-3 mb-1">
        <span className="font-mono font-medium text-foreground">{p.id}</span>
        {p.isRec ? (
          <span className="text-[10px] text-primary font-medium uppercase tracking-wider">
            Recommendation
          </span>
        ) : (
          <span className="text-[10px] text-muted-foreground capitalize">{p.status}</span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-muted-foreground">
        <span>Temperature</span>
        <span className="text-foreground tabular text-right">{fmtTemp(p.temperatureC)}</span>
        <span>Time</span>
        <span className="text-foreground tabular text-right">{fmtTime(p.timeH)}</span>
        {!p.isRec && (
          <>
            <span>Yield</span>
            <span className="text-foreground tabular text-right">{p.y.toFixed(0)}%</span>
            <span>Impurity</span>
            <span className="text-foreground tabular text-right">{p.impurity.toFixed(1)}%</span>
          </>
        )}
        {p.isRec && (
          <>
            <span>Predicted</span>
            <span className="text-foreground tabular text-right">
              {p.y}% <span className="text-muted-foreground">± {p.uncertaintyPct}%</span>
            </span>
          </>
        )}
        <span>Solvent</span>
        <span className="text-foreground text-right">{p.solvent}</span>
        <span>Catalyst</span>
        <span className="text-foreground text-right font-mono">{p.catalyst}</span>
        <span>Loading</span>
        <span className="text-foreground tabular text-right">{fmtLoading(p.loading)}</span>
      </div>
    </div>
  );
}
