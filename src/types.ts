// Explicit, narrow types. No generics, no speculation.

export type Solvent = "Toluene" | "THF" | "DMF" | "MeOH" | "EtOH" | "Dioxane";
export type Catalyst = "Pd/C" | "Pd(OAc)2" | "RuPhos" | "XPhos" | "NiCl2(dppe)";

/** Scanning-friendly status; set per run from outcomes. */
export type RunStatus =
  | "best"           // top performer
  | "strong"         // high yield, clean
  | "nominal"        // unremarkable
  | "risky"          // high impurity or borderline failure
  | "failed";        // very low yield

export interface Experiment {
  id: string;                        // e.g. "EXP-001"
  temperatureC: number;              // 40–140
  timeH: number;                     // 1–24
  solvent: Solvent;
  catalyst: Catalyst;
  catalystLoadingMolPct: number;     // 0.5–10
  yieldPct: number;                  // 0–100
  impurityPct: number;               // 0–20
  status: RunStatus;
  notes?: string;                    // one-line rationale / observation
}

/** Candidate next experiment produced by the heuristic recommender. */
export type RecommendationKind =
  | "safe"            // exploit — near strong-performing region
  | "high-upside"     // explore — plausibly better than current best
  | "underexplored";  // fill a gap in condition space

export interface Recommendation {
  id: string;                        // e.g. "CAND-01"
  kind: RecommendationKind;
  // Proposed conditions
  temperatureC: number;
  timeH: number;
  solvent: Solvent;
  catalyst: Catalyst;
  catalystLoadingMolPct: number;
  // Heuristic-derived signals (0–100, rounded)
  predictedYieldPct: number;         // point estimate
  uncertaintyPct: number;            // half-width of the predicted band
  recommendationScore: number;       // 0–100, composite rank
  // Explanation surfaced in the UI
  rationale: string;                 // 1–2 sentences, plain language
  neighborIds: string[];             // experiments this draws evidence from
}
