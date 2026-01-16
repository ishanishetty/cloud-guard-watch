import { Activity, ShieldCheck, AlertTriangle, Users } from "lucide-react";
import { IAMEvent } from "@/types/event";

interface StatsOverviewProps {
  events: IAMEvent[];
}

export function StatsOverview({ events }: StatsOverviewProps) {
  const totalEvents = events.length;
  const highRiskCount = events.filter((e) => e.riskLevel === "HIGH").length;
  const mediumRiskCount = events.filter((e) => e.riskLevel === "MEDIUM").length;
  const uniqueUsers = new Set(events.map((e) => e.user)).size;

  const stats = [
    {
      label: "Total Events",
      value: totalEvents,
      icon: Activity,
      description: "Analyzed this session",
      trend: null,
    },
    {
      label: "High Risk",
      value: highRiskCount,
      icon: AlertTriangle,
      description: "Requires attention",
      trend: highRiskCount > 0 ? "critical" : null,
    },
    {
      label: "Medium Risk",
      value: mediumRiskCount,
      icon: ShieldCheck,
      description: "Under monitoring",
      trend: mediumRiskCount > 0 ? "warning" : null,
    },
    {
      label: "Unique Users",
      value: uniqueUsers,
      icon: Users,
      description: "Distinct identities",
      trend: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="stat-card animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">
                  {stat.label}
                </p>
                <p className="text-3xl font-semibold mt-1 tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </div>
              <div
                className={`p-2.5 rounded-lg ${
                  stat.trend === "critical"
                    ? "bg-risk-high/10 text-risk-high"
                    : stat.trend === "warning"
                    ? "bg-risk-medium/10 text-risk-medium"
                    : "bg-primary/10 text-primary"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
