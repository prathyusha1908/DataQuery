import { Database, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-brand shadow-soft">
        <Database className="size-4 text-primary-foreground" strokeWidth={2.4} />
        <Sparkles className="absolute -right-1 -top-1 size-3.5 text-warning" strokeWidth={2.6} />
      </span>
      {!compact && (
        <span className="font-display text-[1.05rem] font-semibold tracking-tight">
          DataQuery <span className="text-gradient-brand">AI</span>
        </span>
      )}
    </span>
  );
}
