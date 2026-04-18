import type { Recommendation } from "@/types";

/**
 * Hand-authored recommendations. We are NOT running a real optimizer.
 * Each candidate is explicitly tied to 2–3 neighbor experiments, and the
 * rationale is written to match what a scientist would see on the charts.
 *
 * Covers the three kinds: safe (exploit), high-upside (explore), underexplored.
 */
export const RECOMMENDATIONS: Recommendation[] = [
  {
    id: "CAND-01",
    kind: "safe",
    temperatureC: 95,
    timeH: 9,
    solvent: "Toluene",
    catalyst: "Pd(OAc)2",
    catalystLoadingMolPct: 3.0,
    predictedYieldPct: 91,
    uncertaintyPct: 3,           // tight band — lots of evidence
    recommendationScore: 88,
    rationale:
      "Replicates conditions in the densest high-yield cluster. Low risk, low information gain — use to confirm reproducibility of the current best.",
    neighborIds: ["EXP-017", "EXP-018", "EXP-003"],
  },
  {
    id: "CAND-02",
    kind: "high-upside",
    temperatureC: 100,
    timeH: 9,
    solvent: "Dioxane",
    catalyst: "RuPhos",
    catalystLoadingMolPct: 1.0,
    predictedYieldPct: 85,
    uncertaintyPct: 8,           // wider band — fewer neighbors
    recommendationScore: 92,
    rationale:
      "RuPhos/Dioxane has matched Pd(OAc)2 yields at a third of the loading. Nudging T and t up from the existing cluster could exceed the current best.",
    neighborIds: ["EXP-050", "EXP-031", "EXP-030"],
  },
  {
    id: "CAND-03",
    kind: "underexplored",
    temperatureC: 100,
    timeH: 10,
    solvent: "Toluene",
    catalyst: "Pd(OAc)2",
    catalystLoadingMolPct: 1.0,
    predictedYieldPct: 78,
    uncertaintyPct: 9,
    recommendationScore: 74,
    rationale:
      "Low-loading Pd(OAc)2 (1 mol%) is under-sampled but consistently clean. A slightly longer run here tests whether we can halve catalyst cost without losing yield.",
    neighborIds: ["EXP-047", "EXP-048", "EXP-049"],
  },
  {
    id: "CAND-04",
    kind: "high-upside",
    temperatureC: 105,
    timeH: 8,
    solvent: "Toluene",
    catalyst: "XPhos",
    catalystLoadingMolPct: 2.0,
    predictedYieldPct: 82,
    uncertaintyPct: 7,
    recommendationScore: 76,
    rationale:
      "XPhos/Toluene tracked ~3–5% below Pd(OAc)2 in shared conditions but was never pushed near the sweet spot. Worth one run at 105 °C to close the comparison.",
    neighborIds: ["EXP-034", "EXP-033", "EXP-042"],
  },
];
