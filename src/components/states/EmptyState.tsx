import { FilterX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-3">
        <FilterX className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-foreground">No experiments match these filters</p>
      <p className="text-xs text-muted-foreground mt-1 max-w-sm">
        Try broadening the solvent, catalyst, or status filter — or clear them to see all 52 runs.
      </p>
      <Button variant="outline" size="sm" className="mt-4" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  );
}
