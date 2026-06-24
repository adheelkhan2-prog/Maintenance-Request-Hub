import { cn } from "@/lib/utils";

interface StatusPillProps {
  status: "Open" | "In Progress" | "Resolved" | "Urgent";
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  const styles = {
    "Open": "bg-[#FEF3C7] text-[#92400E]",
    "In Progress": "bg-[#DBEAFE] text-[#1E40AF]",
    "Resolved": "bg-[#DCFCE7] text-[#166534]",
    "Urgent": "bg-[#FEE2E2] text-[#991B1B]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap",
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
    "High": "bg-[#EF4444]",
    "Medium": "bg-[#F59E0B]",
    "Low": "bg-[#9CA3AF]",
  };

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <span className={cn("h-2 w-2 rounded-full", colors[priority])} />
      <span className="text-sm text-muted-foreground">{priority}</span>
    </div>
  );
}
