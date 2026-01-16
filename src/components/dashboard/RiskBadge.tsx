import { cn } from "@/lib/utils";
import { RiskLevel } from "@/types/event";

interface RiskBadgeProps {
  level: RiskLevel;
  size?: "sm" | "md";
}

export function RiskBadge({ level, size = "md" }: RiskBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-semibold rounded-full uppercase tracking-wide",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-xs",
        level === "LOW" && "risk-badge-low",
        level === "MEDIUM" && "risk-badge-medium",
        level === "HIGH" && "risk-badge-high animate-pulse-subtle"
      )}
    >
      {level}
    </span>
  );
}
