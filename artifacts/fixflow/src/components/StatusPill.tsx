import { cn } from "@/lib/utils";

interface StatusPillProps {
  status: "Open" | "In Progress" | "Resolved" | "Urgent";
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  const styles = {
    "Open": "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-500 dark:border-amber-500/20",
    "In Progress": "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20",
    "Resolved": "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
    "Urgent": "bg-red-100 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-sm text-xs font-bold uppercase tracking-wider whitespace-nowrap border",
        styles[status],
        className
      )}
      data-testid={`status-${status.toLowerCase().replace(" ", "-")}`}
    >
      {status}
    </span>
  );
}

export function PriorityDot({ priority, className }: { priority: "Low" | "Medium" | "High", className?: string }) {
  const colors = {
    "High": "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]",
    "Medium": "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]",
    "Low": "bg-slate-400",
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className={cn("h-2 w-2 rounded-full", colors[priority])} />
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{priority}</span>
    </div>
  );
}
