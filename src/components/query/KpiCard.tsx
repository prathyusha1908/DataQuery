import { TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { KpiMetric } from "@/types";

export function KpiCard({ metric, className }: { metric: KpiMetric; className?: string }) {
  const positive = (metric.delta ?? 0) >= 0;
  return (
    <Card className={cn("gap-2 p-4 shadow-soft", className)}>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {metric.label}
      </p>
      <p className="font-display text-2xl font-semibold tracking-tight">{metric.value}</p>
      <div className="flex items-center gap-2 text-xs">
        {metric.delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium",
              positive ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive",
            )}
          >
            {positive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {positive ? "+" : ""}
            {metric.delta}%
          </span>
        )}
        {metric.hint && <span className="truncate text-muted-foreground">{metric.hint}</span>}
      </div>
    </Card>
  );
}
