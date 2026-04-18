import type { Experiment } from "@/types";

/**
 * 52 seeded experiments designed so the default view tells a story:
 *   - A clear "best run" (EXP-017, Pd(OAc)2 / Toluene, 95 °C, 8h)
 *   - A "risky region" above ~125 °C where impurities climb
 *   - Underexplored area: RuPhos at low loading, and Dioxane broadly
 *   - A few outright failures (mismatched solvent/catalyst at extreme T)
 *
 * Data is hand-tuned, not randomized, so the charts have a narrative shape.
 */
export const EXPERIMENTS: Experiment[] = [
  // --- Sweet spot: Pd(OAc)2 / Toluene, 85–105 °C, 6–10h ---
  { id: "EXP-001", temperatureC: 85,  timeH: 6,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.0, yieldPct: 71, impurityPct: 3.1, status: "strong",  notes: "Clean reaction, slight residual SM." },
  { id: "EXP-002", temperatureC: 90,  timeH: 8,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 82, impurityPct: 2.4, status: "strong" },
  { id: "EXP-003", temperatureC: 95,  timeH: 8,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 88, impurityPct: 1.9, status: "strong" },
  { id: "EXP-004", temperatureC: 100, timeH: 8,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 87, impurityPct: 2.2, status: "strong" },
  { id: "EXP-005", temperatureC: 95,  timeH: 10, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 85, impurityPct: 2.6, status: "strong" },
  { id: "EXP-006", temperatureC: 100, timeH: 10, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 84, impurityPct: 2.8, status: "strong" },

  // Best run
  { id: "EXP-017", temperatureC: 95,  timeH: 8,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 93, impurityPct: 1.4, status: "best", notes: "Highest yield observed. Low impurity. Candidate baseline." },

  // Near-best
  { id: "EXP-018", temperatureC: 95,  timeH: 9,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.8, yieldPct: 90, impurityPct: 1.6, status: "strong" },
  { id: "EXP-019", temperatureC: 100, timeH: 9,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 89, impurityPct: 2.0, status: "strong" },

  // --- Nominal Pd(OAc)2 runs around the edges ---
  { id: "EXP-007", temperatureC: 80,  timeH: 4,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 1.5, yieldPct: 54, impurityPct: 3.4, status: "nominal" },
  { id: "EXP-008", temperatureC: 110, timeH: 6,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.0, yieldPct: 74, impurityPct: 4.8, status: "nominal" },
  { id: "EXP-009", temperatureC: 70,  timeH: 8,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.0, yieldPct: 48, impurityPct: 3.0, status: "nominal" },
  { id: "EXP-010", temperatureC: 85,  timeH: 12, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.0, yieldPct: 76, impurityPct: 3.6, status: "nominal" },

  // --- Pd/C — generally OK, a bit lower yields ---
  { id: "EXP-011", temperatureC: 90,  timeH: 8,  solvent: "Toluene", catalyst: "Pd/C",     catalystLoadingMolPct: 3.0, yieldPct: 68, impurityPct: 3.9, status: "nominal" },
  { id: "EXP-012", temperatureC: 95,  timeH: 10, solvent: "Toluene", catalyst: "Pd/C",     catalystLoadingMolPct: 3.5, yieldPct: 72, impurityPct: 3.2, status: "nominal" },
  { id: "EXP-013", temperatureC: 100, timeH: 8,  solvent: "THF",     catalyst: "Pd/C",     catalystLoadingMolPct: 3.0, yieldPct: 61, impurityPct: 4.1, status: "nominal" },
  { id: "EXP-014", temperatureC: 85,  timeH: 12, solvent: "EtOH",    catalyst: "Pd/C",     catalystLoadingMolPct: 3.0, yieldPct: 58, impurityPct: 3.5, status: "nominal" },

  // --- THF/DMF explorations — mixed ---
  { id: "EXP-015", temperatureC: 90,  timeH: 8,  solvent: "THF",     catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 69, impurityPct: 3.0, status: "nominal" },
  { id: "EXP-016", temperatureC: 100, timeH: 8,  solvent: "DMF",     catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 64, impurityPct: 5.2, status: "nominal", notes: "DMF seems to drive up impurities." },
  { id: "EXP-020", temperatureC: 95,  timeH: 10, solvent: "DMF",     catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 66, impurityPct: 5.8, status: "nominal" },

  // --- RISKY region: hot, impurity climbs ---
  { id: "EXP-021", temperatureC: 125, timeH: 6,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 75, impurityPct: 9.8,  status: "risky", notes: "Noticeable decomposition." },
  { id: "EXP-022", temperatureC: 130, timeH: 8,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 71, impurityPct: 12.4, status: "risky" },
  { id: "EXP-023", temperatureC: 135, timeH: 6,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 62, impurityPct: 14.1, status: "risky", notes: "Impurity > 14%. Do not repeat." },
  { id: "EXP-024", temperatureC: 140, timeH: 4,  solvent: "DMF",     catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 55, impurityPct: 16.2, status: "risky" },
  { id: "EXP-025", temperatureC: 130, timeH: 10, solvent: "DMF",     catalyst: "Pd/C",     catalystLoadingMolPct: 3.5, yieldPct: 48, impurityPct: 15.0, status: "risky" },

  // --- FAILED runs ---
  { id: "EXP-026", temperatureC: 60,  timeH: 2,  solvent: "MeOH",    catalyst: "Pd/C",     catalystLoadingMolPct: 1.0, yieldPct: 12, impurityPct: 6.0,  status: "failed", notes: "Too cold, too short." },
  { id: "EXP-027", temperatureC: 140, timeH: 2,  solvent: "MeOH",    catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.0, yieldPct: 18, impurityPct: 18.5, status: "failed", notes: "MeOH boils at 65 °C. Poor choice." },
  { id: "EXP-028", temperatureC: 50,  timeH: 6,  solvent: "THF",     catalyst: "Pd/C",     catalystLoadingMolPct: 1.0, yieldPct: 22, impurityPct: 4.8,  status: "failed" },
  { id: "EXP-029", temperatureC: 140, timeH: 12, solvent: "DMF",     catalyst: "Pd(OAc)2", catalystLoadingMolPct: 4.0, yieldPct: 29, impurityPct: 19.6, status: "failed", notes: "Severe degradation." },

  // --- UNDEREXPLORED: RuPhos at low loading (only a few runs, promising) ---
  { id: "EXP-030", temperatureC: 90,  timeH: 8,  solvent: "Dioxane", catalyst: "RuPhos",   catalystLoadingMolPct: 1.0, yieldPct: 78, impurityPct: 2.1, status: "strong", notes: "Only 1 mol% — promising efficiency." },
  { id: "EXP-031", temperatureC: 95,  timeH: 10, solvent: "Dioxane", catalyst: "RuPhos",   catalystLoadingMolPct: 1.0, yieldPct: 80, impurityPct: 2.3, status: "strong" },
  { id: "EXP-032", temperatureC: 85,  timeH: 12, solvent: "Dioxane", catalyst: "RuPhos",   catalystLoadingMolPct: 1.5, yieldPct: 73, impurityPct: 2.0, status: "nominal" },

  // --- XPhos — limited data ---
  { id: "EXP-033", temperatureC: 95,  timeH: 8,  solvent: "Toluene", catalyst: "XPhos",    catalystLoadingMolPct: 2.0, yieldPct: 74, impurityPct: 2.8, status: "nominal" },
  { id: "EXP-034", temperatureC: 100, timeH: 10, solvent: "Toluene", catalyst: "XPhos",    catalystLoadingMolPct: 2.5, yieldPct: 77, impurityPct: 2.5, status: "strong" },
  { id: "EXP-035", temperatureC: 90,  timeH: 8,  solvent: "THF",     catalyst: "XPhos",    catalystLoadingMolPct: 2.0, yieldPct: 66, impurityPct: 3.0, status: "nominal" },

  // --- NiCl2(dppe) — cheap Ni catalyst, lower but not bad ---
  { id: "EXP-036", temperatureC: 100, timeH: 12, solvent: "Dioxane", catalyst: "NiCl2(dppe)", catalystLoadingMolPct: 5.0, yieldPct: 59, impurityPct: 4.2, status: "nominal" },
  { id: "EXP-037", temperatureC: 110, timeH: 10, solvent: "Dioxane", catalyst: "NiCl2(dppe)", catalystLoadingMolPct: 5.0, yieldPct: 63, impurityPct: 4.8, status: "nominal" },
  { id: "EXP-038", temperatureC: 95,  timeH: 14, solvent: "Toluene", catalyst: "NiCl2(dppe)", catalystLoadingMolPct: 7.0, yieldPct: 52, impurityPct: 5.1, status: "nominal" },

  // --- Various mid-range fill-in runs to make table dense ---
  { id: "EXP-039", temperatureC: 75,  timeH: 10, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.0, yieldPct: 55, impurityPct: 2.9, status: "nominal" },
  { id: "EXP-040", temperatureC: 80,  timeH: 14, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.0, yieldPct: 64, impurityPct: 3.1, status: "nominal" },
  { id: "EXP-041", temperatureC: 105, timeH: 6,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 81, impurityPct: 3.3, status: "strong" },
  { id: "EXP-042", temperatureC: 105, timeH: 8,  solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 86, impurityPct: 2.7, status: "strong" },
  { id: "EXP-043", temperatureC: 100, timeH: 6,  solvent: "THF",     catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 67, impurityPct: 3.2, status: "nominal" },
  { id: "EXP-044", temperatureC: 90,  timeH: 14, solvent: "EtOH",    catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.5, yieldPct: 60, impurityPct: 3.8, status: "nominal" },
  { id: "EXP-045", temperatureC: 85,  timeH: 16, solvent: "EtOH",    catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 63, impurityPct: 4.0, status: "nominal" },
  { id: "EXP-046", temperatureC: 100, timeH: 12, solvent: "THF",     catalyst: "Pd(OAc)2", catalystLoadingMolPct: 3.0, yieldPct: 72, impurityPct: 2.9, status: "nominal" },

  // --- Low-loading Pd(OAc)2 — interesting frontier ---
  { id: "EXP-047", temperatureC: 95,  timeH: 10, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 1.0, yieldPct: 70, impurityPct: 2.3, status: "nominal", notes: "Low loading, decent yield." },
  { id: "EXP-048", temperatureC: 100, timeH: 12, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 1.0, yieldPct: 73, impurityPct: 2.5, status: "nominal" },
  { id: "EXP-049", temperatureC: 95,  timeH: 12, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 0.5, yieldPct: 58, impurityPct: 2.8, status: "nominal", notes: "0.5 mol% — sluggish but selective." },

  // --- A couple more RuPhos/XPhos to justify recommendations ---
  { id: "EXP-050", temperatureC: 100, timeH: 8,  solvent: "Dioxane", catalyst: "RuPhos",   catalystLoadingMolPct: 1.5, yieldPct: 82, impurityPct: 2.0, status: "strong", notes: "RuPhos in Dioxane looking excellent." },
  { id: "EXP-051", temperatureC: 90,  timeH: 6,  solvent: "Toluene", catalyst: "XPhos",    catalystLoadingMolPct: 1.5, yieldPct: 68, impurityPct: 2.7, status: "nominal" },
  { id: "EXP-052", temperatureC: 105, timeH: 10, solvent: "Toluene", catalyst: "Pd(OAc)2", catalystLoadingMolPct: 2.0, yieldPct: 83, impurityPct: 3.0, status: "strong" },
];
