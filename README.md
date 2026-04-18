# Experiment Recommendation Dashboard

A frontend-only SPA that helps a chemist review completed reaction runs, compare
outcomes, and pick the most promising next experiments. Built as a product demo —
the priority is information hierarchy, scanability, and trustworthy UX, not a real
optimization engine.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173. The build is also clean: `npm run build`.

## What it does

On load, the dashboard shows:

- **A summary strip** — total runs, best yield (and which run achieved it), count of
  strong runs, count of risky runs. This is the first thing a CEO sees; the numbers
  should tell the story before any chart is read.
- **A dense experiment table** — 52 seeded runs with ID, temperature, time, solvent,
  catalyst, loading, yield, impurity, status, and notes. Sortable by every numeric
  column, filterable by solvent, catalyst, status, or free-text search.
- **A recommendations panel** — 4 candidate next experiments, each labeled *Safe
  replicate*, *High upside*, or *Underexplored*. Each card shows predicted yield with
  an uncertainty band, a one-line rationale, and chips for the specific historical
  runs the recommendation draws on.
- **Two scatter charts** — yield vs. temperature and yield vs. time. Completed runs
  as dots (color-coded by status), recommendations overlaid as indigo diamonds.
- **A compare drawer** — select up to 3 rows, open the drawer, see conditions and
  outcomes side-by-side with deltas computed against the highest-yielding run in
  the selection. Includes a plain-language "at a glance" summary.

### Cross-component signal

Hovering a recommendation card highlights its neighbor experiments in both the
table (row highlight) and the charts (dim non-neighbors, halo neighbors). This is
the single most product-meaningful interaction — it makes "why this suggestion?"
immediately visible instead of requiring the user to hunt for IDs.

### Shareable views

Filters and selected experiment IDs are synced to the URL query string. A
scientist can copy a link showing "just the risky DMF runs, EXP-024 and EXP-029
preselected" and paste it into Slack. The **Share view** button copies the
current URL with success/failure feedback and falls back to `execCommand` if
the async Clipboard API is unavailable (e.g. non-secure contexts).

*Not* synced: sort state, drawer open/close, which recommendation is focused.
Those are transient UI concerns and would make the URL noisy for no real benefit.

**URL input is treated as untrusted.** `src/lib/url-state.ts` validates every
value on read: enum filters are allowlisted against the known sets, the search
query is clamped to 200 chars, and the `sel` list is deduped, filtered against
real experiment IDs, and capped at `MAX_SELECTED` (3). A hand-edited URL like
`?sel=EXP-001,EXP-001,EXP-999,…,EXP-NONSENSE` produces at most three valid
unique IDs. `MAX_SELECTED` is exported from `url-state.ts` as the single source
of truth for both the UI and the URL-parser.

### Accessibility

- Recommendation cards are real `<button>` elements with descriptive
  `aria-label`s summarizing each recommendation, and focus-visible rings. The
  evidence-highlighting interaction is wired to `onFocus`/`onBlur` as well as
  hover, so keyboard users get parity. The cards have no toggled state — hover
  or focus is the entire interaction model — so there's no `aria-pressed`.
- Summary stats, the filter strip, and the table selection strip all respect
  tab order.
- The drawer is Radix Dialog under the hood, which handles focus trapping and
  escape-to-close.

## Stack

- **React 19** + **TypeScript** (strict mode)
- **Vite 8** for dev/build
- **Tailwind CSS v3** with shadcn-style design tokens (muted indigo accent, neutral
  slate base, semantic success/warning/danger)
- **TanStack Table** for sorting + row selection
- **Recharts** for the two scatter plots
- **Radix UI** primitives (Dialog for the drawer, Select for filters, Checkbox for
  row selection)
- **Lucide** for icons

Typography: **Inter Tight** for UI, **JetBrains Mono** for IDs and catalyst names.
All numeric columns use tabular numerals so columns align visually even when
digits vary in width.

No Zustand, no URL router, no backend layer. The whole app is a single screen.

## Recommendation approach

Recommendations are **hand-authored**, not computed. This is intentional: for a
frontend demo, a legible heuristic beats a real optimizer that the UI can't
explain. The four candidates were chosen to demonstrate the three strategies a
real Bayesian optimizer would balance:

1. **Exploit** — replicate the densest high-yield cluster (CAND-01).
2. **Explore** — push into regions with matching evidence but higher upside
   (CAND-02 RuPhos/Dioxane, CAND-04 XPhos/Toluene).
3. **Fill gaps** — probe under-sampled conditions (CAND-03 low-loading Pd).

Each recommendation has:

- A **predicted yield** (point estimate) and **uncertainty** (half-width of the
  predicted band). Uncertainty is wider where fewer neighbor runs exist — so
  CAND-01 shows ±3% while the underexplored CAND-03 shows ±9%.
- A **rationale string** that was written to match what the charts will show —
  a scientist who reads the card should find the same pattern if they squint
  at the scatter plot.
- **Neighbor IDs** — 2–3 specific historical runs the recommendation cites as
  evidence. Hovering the card highlights those rows and points.

If you wanted a real recommender, this is where a Gaussian process surrogate
plus an acquisition function would go. For a frontend demo, explainability is
more impressive than prediction quality, so the heuristic is explicit.

## Key tradeoffs

**TanStack Table vs. hand-rolled `<table>`.** TanStack wins at this scale.
Sorting + row selection + stable column sizing for ~50 rows is exactly its sweet
spot, and rolling my own would have been ~150 lines of worse code. I avoided its
exotic features (no faceted filters, no grouping, no pagination) — at 52 rows a
single scroll container is fine.

**No virtualization.** At 52 rows it's pure overhead. The table has a `max-height`
and scrolls natively. Virtualization would become relevant past ~200 rows.

**Two charts, not four.** The brief listed yield-vs-temperature and yield-vs-time.
I considered adding a yield-vs-loading chart and a 2D heatmap, but that starts
competing for attention with the recommendation panel. Two charts with good
legends beat four charts that nobody reads.

**One encoding per chart dimension.** Points are colored by status, full stop.
I intentionally did not encode loading as size or impurity as opacity — dual
encodings look clever but make readability worse, and the user called this out
directly.

**Uncertainty as a visual band, not a real statistical interval.** The bands are
derived from a hand-assigned `uncertaintyPct` on each recommendation. I did not
build bootstrap resampling or a fitted model — that would be a lie dressed as
statistics. The band is an honest UI signal about recommendation confidence,
nothing more.

**URL state is scoped.** Filters and selected IDs go to the URL. Sort state,
drawer state, and focused recommendation do not. Everything in the URL should be
worth pasting into a message.

## Data

`src/data/experiments.ts` — 52 runs hand-tuned so the default view tells a
story at a glance:

- A **sweet spot** around Pd(OAc)₂ / Toluene / 90–100 °C / 8–10h where yields
  cluster near 85–93%.
- A **clear best run** (EXP-017, 93% yield, 1.4% impurity).
- A **risky region** above 125 °C where impurity climbs past 10% and yields
  start dropping — easy to spot on the temperature chart.
- **Failures** from obviously-wrong choices (e.g., MeOH at 140 °C where it
  would boil).
- An **underexplored corner** with RuPhos/Dioxane at low loading that's
  performing unusually well for how few runs it has — which is exactly why
  CAND-02 targets it.

`src/data/recommendations.ts` — 4 candidates, each explicitly tied to neighbor
experiment IDs. The rationale strings are written to match what the data
actually shows.

## Project structure

```
src/
  App.tsx                       # dashboard composition + filter/selection logic
  main.tsx
  index.css
  types.ts                      # Experiment, Recommendation, RunStatus, etc.
  data/
    experiments.ts              # 52 seeded runs
    recommendations.ts          # 4 hand-authored candidates
  lib/
    utils.ts                    # cn() for class merging
    format.ts                   # number/unit formatters
    url-state.ts                # filters + selected IDs <-> search params
  components/
    Header.tsx                  # title + summary stat strip
    TableFilters.tsx            # search + solvent/catalyst/status
    ExperimentTable.tsx         # TanStack Table, sort, select (cap 3)
    StatusBadge.tsx             # run status -> visual variant
    RecommendationPanel.tsx     # list + heuristic explanation
    RecommendationCard.tsx      # kind, predicted yield band, rationale
    YieldCharts.tsx             # two scatter plots
    CompareDrawer.tsx           # side-by-side + deltas + narrative
    states/
      Skeleton.tsx              # initial load skeleton
      EmptyState.tsx            # filters match zero rows
    ui/                         # shadcn primitives (button, badge, ...)
```

## Demo affordance: the loading delay

There is a deliberate **~280ms delay on initial mount** before the dashboard
renders, so the skeleton state is visible when someone opens the app. The brief
asks for polished loading states and there's no real fetch to drive one,
otherwise. See `DEMO_LOAD_MS` in `App.tsx`. Remove it for a real deployment.

## What was intentionally left out

- **Authentication, multi-user, admin screens** — not in scope.
- **Real backend / API layer.** All data is a local TypeScript file.
- **Real ML or Bayesian optimization.** The recommender is a hand-authored
  heuristic (documented above).
- **Table virtualization.** Not needed at 52 rows.
- **Export to CSV / queue experiment button.** The Queue button is a disabled
  placeholder — this is a demo, there's no backend to queue to.
- **Mobile-first layout.** Dense scientific dashboards are desktop-first. The
  layout stacks reasonably below ~1200px but isn't optimized for phones.
- **Dark mode toggle.** The CSS tokens are ready for it, but no toggle was
  requested.

## Code quality notes

- TypeScript `strict: true`, zero build errors
- `npm run lint` passes clean with zero warnings
- No unused imports, no dead code
- Three scoped `eslint-disable` comments, each with a stated reason:
  two shadcn/Radix wrapper files re-export primitives alongside components
  (the `react-refresh/only-export-components` rule doesn't know about this
  pattern), and the TanStack Table `useReactTable` hook returns non-memoizable
  functions (known React Compiler interop gap)
- No speculative abstractions (no "dashboard engine", no plugin system, no
  generic data-table framework — just the components this dashboard needed)
- No custom hooks for single-use logic; the URL-state hook is the only hook,
  and it's used across the whole app
- Comments only where they explain a decision, not where they describe code
