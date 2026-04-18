import { cn } from "@/lib/utils";

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-md bg-gradient-to-r from-muted via-muted/40 to-muted",
        "bg-[length:200%_100%] animate-shimmer",
        className
      )}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen p-6">
      {/* Header skeleton */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col gap-2">
          <Shimmer className="h-5 w-56" />
          <Shimmer className="h-3 w-80" />
        </div>
        <Shimmer className="h-8 w-32" />
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* Left: table + charts */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <Shimmer className="h-8 w-full mb-3" />
            {Array.from({ length: 10 }).map((_, i) => (
              <Shimmer key={i} className="h-6 w-full mb-2" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Shimmer className="h-60" />
            <Shimmer className="h-60" />
          </div>
        </div>

        {/* Right: recommendations */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-3">
          <Shimmer className="h-5 w-48 mb-1" />
          <Shimmer className="h-40" />
          <Shimmer className="h-40" />
          <Shimmer className="h-40" />
        </div>
      </div>
    </div>
  );
}
