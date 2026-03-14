import { IAMEvent } from "@/types/event";
import { StatsOverview } from "./StatsOverview";
import { RiskBadge } from "./RiskBadge";
import { SecurityScore } from "./SecurityScore";
import { EventAnalytics } from "./EventAnalytics";
import { ExportPanel } from "./ExportPanel";
import { Shield, TrendingUp, Clock, Activity } from "lucide-react";

interface DashboardOverviewProps {
  events: IAMEvent[];
}

export function DashboardOverview({ events }: DashboardOverviewProps) {
  const recentEvents = events.slice(0, 5);
  const riskDistribution = {
    low: events.filter((e) => e.riskLevel === "LOW").length,
    medium: events.filter((e) => e.riskLevel === "MEDIUM").length,
    high: events.filter((e) => e.riskLevel === "HIGH").length,
  };
  const total = events.length || 1;

  return (
    <div className="space-y-6">
      <StatsOverview events={events} />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Risk Distribution */}
        <div className="card-elevated p-6">
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            Risk Distribution
          </h3>
          <div className="space-y-4">
            {[
              { level: "LOW" as const, count: riskDistribution.low },
              { level: "MEDIUM" as const, count: riskDistribution.medium },
              { level: "HIGH" as const, count: riskDistribution.high },
            ].map(({ level, count }) => (
              <div key={level} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <RiskBadge level={level} size="sm" />
                  <span className="text-sm text-muted-foreground">
                    {count} ({Math.round((count / total) * 100)}%)
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      level === "LOW"
                        ? "bg-risk-low"
                        : level === "MEDIUM"
                        ? "bg-risk-medium"
                        : "bg-risk-high"
                    }`}
                    style={{ width: `${(count / total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card-elevated p-6 lg:col-span-2">
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-primary" />
            Recent Activity
          </h3>
          {recentEvents.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-8 h-8 text-muted-foreground mx-auto" />
              <p className="text-muted-foreground text-sm mt-2">
                No events analyzed yet
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEvents.map((event, index) => (
                <div
                  key={event.id || index}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        event.riskLevel === "HIGH"
                          ? "bg-risk-high animate-pulse"
                          : event.riskLevel === "MEDIUM"
                          ? "bg-risk-medium"
                          : "bg-risk-low"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{event.action}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {event.user}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <RiskBadge level={event.riskLevel} size="sm" />
                    <span className="text-xs text-muted-foreground hidden sm:inline">
                      {new Date(event.time).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Security Score */}
      <SecurityScore events={events} />

      {/* Event Analytics */}
      <EventAnalytics events={events} />

      {/* Export Panel */}
      <ExportPanel events={events} />

      {/* System Status */}
      <div className="card-elevated p-6 bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg gradient-accent flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-accent-foreground" />
          </div>
          <div>
            <h3 className="font-semibold">System Status: Active</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Real-time IAM anomaly detection is operational. Submit events for
              analysis.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
