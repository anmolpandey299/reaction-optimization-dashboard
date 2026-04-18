import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { UrlState } from "@/lib/url-state";

const SOLVENTS = ["Toluene", "THF", "DMF", "MeOH", "EtOH", "Dioxane"] as const;
const CATALYSTS = ["Pd/C", "Pd(OAc)2", "RuPhos", "XPhos", "NiCl2(dppe)"] as const;
const STATUSES = ["best", "strong", "nominal", "risky", "failed"] as const;

interface Props {
  state: UrlState;
  onQ: (q: string) => void;
  onSolvent: (s: UrlState["solvent"]) => void;
  onCatalyst: (c: UrlState["catalyst"]) => void;
  onStatus: (s: UrlState["status"]) => void;
  onClear: () => void;
  resultCount: number;
  totalCount: number;
}

export function TableFilters({
  state,
  onQ,
  onSolvent,
  onCatalyst,
  onStatus,
  onClear,
  resultCount,
  totalCount,
}: Props) {
  const hasActiveFilters =
    state.q !== "" ||
    state.solvent !== "all" ||
    state.catalyst !== "all" ||
    state.status !== "all";

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="relative flex-1 min-w-[220px] max-w-[320px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        <Input
          value={state.q}
          onChange={(e) => onQ(e.target.value)}
          placeholder="Search ID or notes…"
          className="pl-8 h-8 text-xs"
        />
      </div>

      <Select value={state.solvent} onValueChange={(v) => onSolvent(v as UrlState["solvent"])}>
        <SelectTrigger className="h-8 text-xs w-[130px]">
          <SelectValue placeholder="Solvent" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All solvents</SelectItem>
          {SOLVENTS.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={state.catalyst} onValueChange={(v) => onCatalyst(v as UrlState["catalyst"])}>
        <SelectTrigger className="h-8 text-xs w-[150px]">
          <SelectValue placeholder="Catalyst" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All catalysts</SelectItem>
          {CATALYSTS.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={state.status} onValueChange={(v) => onStatus(v as UrlState["status"])}>
        <SelectTrigger className="h-8 text-xs w-[130px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {s[0]!.toUpperCase() + s.slice(1)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onClear} className="h-8 text-xs gap-1">
          <X className="h-3 w-3" />
          Clear
        </Button>
      )}

      <div className="ml-auto text-xs text-muted-foreground tabular">
        <span className="font-medium text-foreground">{resultCount}</span>
        <span className="mx-1 text-muted-foreground/60">/</span>
        <span>{totalCount}</span>
        <span className="ml-1">runs</span>
      </div>
    </div>
  );
}
