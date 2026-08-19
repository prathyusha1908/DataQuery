import { Check, Loader2 } from "lucide-react";
import { WORKFLOW_STAGES } from "@/hooks/use-chat";
import { cn } from "@/lib/utils";
import type { WorkflowStage } from "@/types";

export function WorkflowStatus({ stage }: { stage: WorkflowStage }) {
  const activeIndex = WORKFLOW_STAGES.findIndex((s) => s.stage === stage);
  if (activeIndex < 0) return null;

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Agent workflow
      </p>
      <ol className="space-y-2">
        {WORKFLOW_STAGES.map((step, i) => {
          const done = i < activeIndex;
          const active = i === activeIndex;
          return (
            <li
              key={step.stage}
              className={cn(
                "flex items-center gap-2.5 text-sm",
                done && "text-muted-foreground",
                active && "font-medium text-foreground",
                !done && !active && "text-muted-foreground/60",
              )}
            >
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full border",
                  done && "border-success/40 bg-success/15 text-success",
                  active && "border-primary/50 bg-primary/12 text-primary",
                  !done && !active && "border-border",
                )}
              >
                {done ? (
                  <Check className="size-3" />
                ) : active ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                )}
              </span>
              {step.label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
