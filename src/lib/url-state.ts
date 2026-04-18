import { useEffect, useMemo, useState } from "react";
import type { Catalyst, RunStatus, Solvent } from "@/types";
import { EXPERIMENTS } from "@/data/experiments";

/**
 * URL-synced dashboard state — strictly validated on read.
 *
 * The URL is untrusted input (hand-edited links, shared pastes, etc.), so every
 * value is checked against an allowlist on the way in. Invalid values fall back
 * to defaults silently; an unknown filter value is safer to drop than to render
 * a broken UI.
 */

// Maximum experiments that can be selected for comparison. Shared with App.tsx
// as the single source of truth.
export const MAX_SELECTED = 3;

// Allowlists mirror the narrow unions in types.ts.
const SOLVENTS: readonly Solvent[] = ["Toluene", "THF", "DMF", "MeOH", "EtOH", "Dioxane"] as const;
const CATALYSTS: readonly Catalyst[] = [
  "Pd/C",
  "Pd(OAc)2",
  "RuPhos",
  "XPhos",
  "NiCl2(dppe)",
] as const;
const STATUSES: readonly RunStatus[] = ["best", "strong", "nominal", "risky", "failed"] as const;

export interface UrlState {
  q: string;
  solvent: Solvent | "all";
  catalyst: Catalyst | "all";
  status: RunStatus | "all";
  selected: string[];
}

const EMPTY: UrlState = {
  q: "",
  solvent: "all",
  catalyst: "all",
  status: "all",
  selected: [],
};

// Built once — O(1) lookup for ID validation.
const VALID_IDS = new Set(EXPERIMENTS.map((e) => e.id));

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | "all" {
  if (value && (allowed as readonly string[]).includes(value)) return value as T;
  return "all";
}

/**
 * Parse selected IDs from the URL:
 *   - split on commas
 *   - drop empty / whitespace-only entries
 *   - dedupe (preserving first-seen order)
 *   - drop IDs that don't match a real experiment
 *   - cap at MAX_SELECTED
 */
function parseSelected(raw: string | null): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const id = part.trim();
    if (!id || seen.has(id) || !VALID_IDS.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= MAX_SELECTED) break;
  }
  return out;
}

// Truncate search query to a sane length — defends against absurdly long URLs.
const MAX_QUERY_LEN = 200;

function readFromLocation(): UrlState {
  if (typeof window === "undefined") return EMPTY;
  const p = new URLSearchParams(window.location.search);
  const rawQ = p.get("q") ?? "";
  return {
    q: rawQ.slice(0, MAX_QUERY_LEN),
    solvent: oneOf<Solvent>(p.get("solvent"), SOLVENTS),
    catalyst: oneOf<Catalyst>(p.get("catalyst"), CATALYSTS),
    status: oneOf<RunStatus>(p.get("status"), STATUSES),
    selected: parseSelected(p.get("sel")),
  };
}

function writeToLocation(s: UrlState) {
  if (typeof window === "undefined") return;
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  if (s.solvent !== "all") p.set("solvent", s.solvent);
  if (s.catalyst !== "all") p.set("catalyst", s.catalyst);
  if (s.status !== "all") p.set("status", s.status);
  if (s.selected.length) p.set("sel", s.selected.join(","));
  const qs = p.toString();
  const url = `${window.location.pathname}${qs ? "?" + qs : ""}`;
  window.history.replaceState(null, "", url);
}

/** Sanitize caller-provided selection updates. Mirrors parseSelected. */
function sanitizeSelected(ids: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of ids) {
    if (!id || seen.has(id) || !VALID_IDS.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= MAX_SELECTED) break;
  }
  return out;
}

export function useUrlState() {
  const [state, setState] = useState<UrlState>(() => readFromLocation());

  // Sync back/forward navigation
  useEffect(() => {
    const onPop = () => setState(readFromLocation());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    writeToLocation(state);
  }, [state]);

  const actions = useMemo(
    () => ({
      setQ: (q: string) => setState((s) => ({ ...s, q: q.slice(0, MAX_QUERY_LEN) })),
      setSolvent: (solvent: UrlState["solvent"]) => setState((s) => ({ ...s, solvent })),
      setCatalyst: (catalyst: UrlState["catalyst"]) => setState((s) => ({ ...s, catalyst })),
      setStatus: (status: UrlState["status"]) => setState((s) => ({ ...s, status })),
      // Selection setter sanitizes to stay honest even if a caller passes bad input.
      setSelected: (selected: string[]) =>
        setState((s) => ({ ...s, selected: sanitizeSelected(selected) })),
      clearFilters: () =>
        setState((s) => ({ ...s, q: "", solvent: "all", catalyst: "all", status: "all" })),
    }),
    []
  );

  return [state, actions] as const;
}
