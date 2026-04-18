import type { RunStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, Circle, Flame, XCircle } from "lucide-react";

const LABEL: Record<RunStatus, string> = {
  best: "Best run",
  strong: "Strong",
  nominal: "Nominal",
  risky: "Risky",
  failed: "Failed",
};

export function StatusBadge({ status }: { status: RunStatus }) {
  switch (status) {
    case "best":
      return (
        <Badge variant="primary" className="gap-1">
          <CheckCircle2 className="h-3 w-3" strokeWidth={2.5} />
          {LABEL.best}
        </Badge>
      );
    case "strong":
      return (
        <Badge variant="success" className="gap-1">
          <CheckCircle2 className="h-3 w-3" strokeWidth={2.5} />
          {LABEL.strong}
        </Badge>
      );
    case "risky":
      return (
        <Badge variant="warning" className="gap-1">
          <Flame className="h-3 w-3" strokeWidth={2.5} />
          {LABEL.risky}
        </Badge>
      );
    case "failed":
      return (
        <Badge variant="danger" className="gap-1">
          <XCircle className="h-3 w-3" strokeWidth={2.5} />
          {LABEL.failed}
        </Badge>
      );
    case "nominal":
    default:
      return (
        <Badge variant="neutral" className="gap-1">
          <Circle className="h-2 w-2" fill="currentColor" />
          {LABEL.nominal}
        </Badge>
      );
  }
}

export function InsightBadge({
  label,
  tone = "neutral",
  icon,
}: {
  label: string;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  icon?: React.ReactNode;
}) {
  return (
    <Badge variant={tone} className="gap-1">
      {icon ?? <AlertTriangle className="h-3 w-3" />}
      {label}
    </Badge>
  );
}
