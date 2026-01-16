import { useState } from "react";
import { AlertTriangle, X, Bell, ShieldAlert } from "lucide-react";
import { IAMEvent } from "@/types/event";
import { Button } from "@/components/ui/button";
import { RiskBadge } from "./RiskBadge";

interface AlertsPanelProps {
  events: IAMEvent[];
}

export function AlertsPanel({ events }: AlertsPanelProps) {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  const highRiskEvents = events.filter(
    (e) => e.riskLevel === "HIGH" && !dismissedIds.has(e.id || "")
  );

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => new Set([...prev, id]));
  };

  if (events.filter((e) => e.riskLevel === "HIGH").length === 0) {
    return (
      <div className="card-elevated p-12 text-center">
        <div className="w-12 h-12 rounded-full bg-risk-low/10 mx-auto flex items-center justify-center">
          <ShieldAlert className="w-6 h-6 text-risk-low" />
        </div>
        <h3 className="font-medium mt-4">No High-Risk Alerts</h3>
        <p className="text-muted-foreground text-sm mt-1">
          All analyzed events are within acceptable risk levels
        </p>
      </div>
    );
  }

  if (highRiskEvents.length === 0) {
    return (
      <div className="card-elevated p-12 text-center">
        <div className="w-12 h-12 rounded-full bg-muted mx-auto flex items-center justify-center">
          <Bell className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-medium mt-4">All Alerts Dismissed</h3>
        <p className="text-muted-foreground text-sm mt-1">
          You've reviewed all high-risk alerts
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setDismissedIds(new Set())}
        >
          Show Dismissed Alerts
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-risk-high" />
          High-Risk Alerts
        </h3>
        <span className="text-sm text-risk-high font-medium">
          {highRiskEvents.length} active alert
          {highRiskEvents.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="space-y-3">
        {highRiskEvents.map((event, index) => (
          <div
            key={event.id || index}
            className="card-elevated border-risk-high/30 bg-risk-high/5 p-4 animate-scale-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-lg bg-risk-high/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-risk-high" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold truncate">{event.user}</span>
                    <RiskBadge level={event.riskLevel} size="sm" />
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {event.action}
                  </p>
                  <div className="mt-2 space-y-1">
                    {event.alerts.map((alert, alertIndex) => (
                      <p
                        key={alertIndex}
                        className="text-sm flex items-start gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-risk-high mt-1.5 shrink-0" />
                        {alert}
                      </p>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(event.time).toLocaleString()}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 hover:bg-risk-high/10 hover:text-risk-high"
                onClick={() => event.id && handleDismiss(event.id)}
              >
                <X className="w-4 h-4" />
                <span className="sr-only">Dismiss alert</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
