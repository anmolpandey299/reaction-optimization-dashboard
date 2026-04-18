import { useMemo } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { Experiment } from "@/types";
import { StatusBadge } from "@/components/StatusBadge";
import { Checkbox } from "@/components/ui/checkbox";
import { fmtLoading, fmtPct, fmtTemp, fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useState } from "react";

const columnHelper = createColumnHelper<Experiment>();

interface Props {
  rows: Experiment[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  maxSelected: number;
  highlightedIds?: Set<string>; // rows referenced by a highlighted recommendation
}

export function ExperimentTable({
  rows,
  selectedIds,
  onToggleSelect,
  maxSelected,
  highlightedIds,
}: Props) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "yieldPct", desc: true }]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const atCap = selectedIds.length >= maxSelected;

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: "select",
        header: () => (
          <div className="w-4 flex items-center justify-center">
            <span className="sr-only">Select</span>
          </div>
        ),
        cell: ({ row }) => {
          const id = row.original.id;
          const checked = selectedSet.has(id);
          const disabled = !checked && atCap;
          return (
            <div className="w-4 flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
              <Checkbox
                checked={checked}
                disabled={disabled}
                onCheckedChange={() => onToggleSelect(id)}
                aria-label={`Select ${id}`}
              />
            </div>
          );
        },
        enableSorting: false,
        size: 32,
      }),
      columnHelper.accessor("id", {
        header: "ID",
        cell: (info) => (
          <span className="font-mono text-[12px] text-foreground">{info.getValue()}</span>
        ),
        size: 88,
      }),
      columnHelper.accessor("temperatureC", {
        header: "Temp",
        cell: (info) => <span className="tabular">{fmtTemp(info.getValue())}</span>,
        size: 72,
      }),
      columnHelper.accessor("timeH", {
        header: "Time",
        cell: (info) => <span className="tabular">{fmtTime(info.getValue())}</span>,
        size: 60,
      }),
      columnHelper.accessor("solvent", {
        header: "Solvent",
        cell: (info) => <span className="text-[12px]">{info.getValue()}</span>,
        size: 80,
      }),
      columnHelper.accessor("catalyst", {
        header: "Catalyst",
        cell: (info) => <span className="text-[12px] font-mono">{info.getValue()}</span>,
        size: 110,
      }),
      columnHelper.accessor("catalystLoadingMolPct", {
        header: "Loading",
        cell: (info) => (
          <span className="tabular text-muted-foreground">{fmtLoading(info.getValue())}</span>
        ),
        size: 80,
      }),
      columnHelper.accessor("yieldPct", {
        header: "Yield",
        cell: (info) => {
          const v = info.getValue();
          const tone =
            v >= 85
              ? "text-[hsl(var(--success))] font-semibold"
              : v >= 70
                ? "text-foreground"
                : v >= 40
                  ? "text-muted-foreground"
                  : "text-[hsl(var(--danger))]";
          return (
            <div className="flex items-center gap-2 tabular">
              <span className={tone}>{fmtPct(v, 0)}</span>
              <div className="h-1 w-10 rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full",
                    v >= 85
                      ? "bg-[hsl(var(--success))]"
                      : v >= 70
                        ? "bg-primary/60"
                        : v >= 40
                          ? "bg-muted-foreground/50"
                          : "bg-[hsl(var(--danger))]"
                  )}
                  style={{ width: `${Math.min(100, Math.max(0, v))}%` }}
                />
              </div>
            </div>
          );
        },
        size: 120,
      }),
      columnHelper.accessor("impurityPct", {
        header: "Impurity",
        cell: (info) => {
          const v = info.getValue();
          const tone =
            v >= 10
              ? "text-[hsl(var(--danger))] font-medium"
              : v >= 5
                ? "text-[hsl(var(--warning))]"
                : "text-muted-foreground";
          return <span className={cn("tabular", tone)}>{fmtPct(v, 1)}</span>;
        },
        size: 78,
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => <StatusBadge status={info.getValue()} />,
        sortingFn: (a, b) => {
          const order = ["best", "strong", "nominal", "risky", "failed"];
          return order.indexOf(a.original.status) - order.indexOf(b.original.status);
        },
        size: 96,
      }),
      columnHelper.accessor((row) => row.notes ?? "", {
        id: "notes",
        header: "Notes",
        cell: (info) => (
          <span className="text-[12px] text-muted-foreground line-clamp-1" title={info.getValue()}>
            {info.getValue() || "—"}
          </span>
        ),
        enableSorting: false,
      }),
    ],
    [selectedSet, atCap, onToggleSelect]
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- useReactTable returns non-memoizable functions; known interop gap with React Compiler.
  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="relative overflow-auto scroll-thin" style={{ maxHeight: "calc(100vh - 360px)", minHeight: 320 }}>
      <table className="w-full text-[13px] border-collapse">
        <thead className="sticky top-0 z-10 bg-card">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id} className="border-b border-border">
              {hg.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const sorted = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    className={cn(
                      "text-left font-medium text-[11px] uppercase tracking-wider text-muted-foreground",
                      "px-3 py-2 select-none",
                      canSort && "cursor-pointer hover:text-foreground"
                    )}
                    style={{ width: header.getSize() }}
                    onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                  >
                    <span className="inline-flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {canSort && (
                        <span className="text-muted-foreground/60">
                          {sorted === "asc" ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : sorted === "desc" ? (
                            <ArrowDown className="h-3 w-3" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-40" />
                          )}
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => {
            const id = row.original.id;
            const isSelected = selectedSet.has(id);
            const isHighlighted = highlightedIds?.has(id);
            return (
              <tr
                key={row.id}
                onClick={() => {
                  // Row click toggles selection (respecting cap)
                  if (!isSelected && atCap) return;
                  onToggleSelect(id);
                }}
                className={cn(
                  "border-b border-border/60 transition-colors cursor-pointer",
                  "hover:bg-muted/40",
                  isSelected && "bg-accent/60 hover:bg-accent/60",
                  isHighlighted && !isSelected && "bg-primary/[0.03]"
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-2 align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
