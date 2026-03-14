import { useMemo } from "react";
import { IAMEvent } from "@/types/event";
import { Shield, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface SecurityScoreProps {
  events: IAMEvent[];
}

export function SecurityScore({ events }: SecurityScoreProps) {
  const securityMetrics = useMemo(() => {
    const total = events.length || 1;
    const highRisk = events.filter((e) => e.riskLevel === "HIGH").length;
    const mediumRisk = events.filter((e) => e.riskLevel === "MEDIUM").length;
    const lowRisk = events.filter((e) => e.riskLevel === "LOW").length;

    // Calculate security score (0-100)
    // Higher score = better security posture
    const score = Math.max(
      0,
      Math.min(
        100,
        100 -
          (highRisk * 15 + mediumRisk * 5 + (total > 0 ? (highRisk / total) * 30 : 0))
      )
    );

    // Calculate trend (comparing first half vs second half of events)
    const midPoint = Math.floor(events.length / 2);
    const firstHalf = events.slice(0, midPoint);
    const secondHalf = events.slice(midPoint);

    const firstHalfHigh = firstHalf.filter((e) => e.riskLevel === "HIGH").length;
    const secondHalfHigh = secondHalf.filter((e) => e.riskLevel === "HIGH").length;

    let trend: "up" | "down" | "stable" = "stable";
    if (secondHalf.length > 0 && firstHalf.length > 0) {
      const firstRatio = firstHalfHigh / firstHalf.length;
      const secondRatio = secondHalfHigh / secondHalf.length;
      
      if (secondRatio < firstRatio - 0.1) trend = "up";
      else if (secondRatio > firstRatio + 0.1) trend = "down";
    }

    // Compliance percentage (events with no high-risk alerts)
    const compliant = events.filter((e) => e.riskLevel !== "HIGH").length;
    const compliance = total > 0 ? (compliant / total) * 100 : 100;

    return {
      score: Math.round(score),
      trend,
      compliance: Math.round(compliance),
      highRisk,
      mediumRisk,
      lowRisk,
      total,
    };
  }, [events]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-green-600";
    if (score >= 60) return "bg-yellow-600";
    return "bg-red-600";
  };

  const TrendIcon =
    securityMetrics.trend === "up"
      ? TrendingUp
      : securityMetrics.trend === "down"
      ? TrendingDown
      : Minus;

  return (
    <div className="card-elevated p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Security Health Score
        </h3>
        <div className="flex items-center gap-2">
          <TrendIcon
            className={cn(
              "w-4 h-4",
              securityMetrics.trend === "up"
                ? "text-green-600"
                : securityMetrics.trend === "down"
                ? "text-red-600"
                : "text-muted-foreground"
            )}
          />
          <span className="text-xs text-muted-foreground capitalize">
            {securityMetrics.trend}
          </span>
        </div>
      </div>

      {/* Score Display */}
      <div className="text-center">
        <div className="relative inline-flex items-center justify-center">
          <div className="relative">
            <div
              className={cn(
                "text-6xl font-bold",
                getScoreColor(securityMetrics.score)
              )}
            >
              {securityMetrics.score}
            </div>
            <div className="text-sm text-muted-foreground mt-1">out of 100</div>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress
          value={securityMetrics.score}
          className="mt-4 h-3"
        />
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
        <div>
          <p className="text-sm text-muted-foreground">Compliance Rate</p>
          <p className="text-2xl font-semibold mt-1">{securityMetrics.compliance}%</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Total Events</p>
          <p className="text-2xl font-semibold mt-1">{securityMetrics.total}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">High Risk</p>
          <p className="text-2xl font-semibold mt-1 text-red-600">
            {securityMetrics.highRisk}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Low Risk</p>
          <p className="text-2xl font-semibold mt-1 text-green-600">
            {securityMetrics.lowRisk}
          </p>
        </div>
      </div>

      {/* Status Message */}
      <div className="pt-4 border-t border-border">
        <p className="text-sm text-muted-foreground text-center">
          {securityMetrics.score >= 80
            ? "✓ Excellent security posture"
            : securityMetrics.score >= 60
            ? "⚠ Good security posture with room for improvement"
            : "⚠ Security posture needs attention"}
        </p>
      </div>
    </div>
  );
}
