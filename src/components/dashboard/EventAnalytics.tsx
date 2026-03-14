import { useMemo } from "react";
import { IAMEvent } from "@/types/event";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Clock, AlertCircle } from "lucide-react";

interface EventAnalyticsProps {
  events: IAMEvent[];
}

const chartConfig = {
  low: { label: "Low Risk", color: "#10b981" },
  medium: { label: "Medium Risk", color: "#f59e0b" },
  high: { label: "High Risk", color: "#ef4444" },
  events: { label: "Events", color: "hsl(var(--primary))" },
};

export function EventAnalytics({ events }: EventAnalyticsProps) {
  // Time series data (last 24 hours or all events grouped by hour)
  const timeSeriesData = useMemo(() => {
    const now = new Date();
    const hours: Record<string, { low: number; medium: number; high: number }> = {};

    events.forEach((event) => {
      const eventTime = new Date(event.time);
      const hourKey = `${eventTime.getHours()}:00`;
      
      if (!hours[hourKey]) {
        hours[hourKey] = { low: 0, medium: 0, high: 0 };
      }

      if (event.riskLevel === "LOW") hours[hourKey].low++;
      else if (event.riskLevel === "MEDIUM") hours[hourKey].medium++;
      else hours[hourKey].high++;
    });

    return Object.entries(hours)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12) // Last 12 hours
      .map(([hour, counts]) => ({
        hour,
        ...counts,
        total: counts.low + counts.medium + counts.high,
      }));
  }, [events]);

  // Risk distribution pie chart data
  const riskDistribution = useMemo(() => {
    const distribution = {
      low: events.filter((e) => e.riskLevel === "LOW").length,
      medium: events.filter((e) => e.riskLevel === "MEDIUM").length,
      high: events.filter((e) => e.riskLevel === "HIGH").length,
    };

    return [
      { name: "Low Risk", value: distribution.low, color: "var(--color-low)" },
      { name: "Medium Risk", value: distribution.medium, color: "var(--color-medium)" },
      { name: "High Risk", value: distribution.high, color: "var(--color-high)" },
    ].filter((item) => item.value > 0);
  }, [events]);

  // Top actions by frequency
  const topActions = useMemo(() => {
    const actionCounts: Record<string, number> = {};
    events.forEach((event) => {
      actionCounts[event.action] = (actionCounts[event.action] || 0) + 1;
    });

    return Object.entries(actionCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([action, count]) => ({ action, count }));
  }, [events]);

  if (events.length === 0) {
    return (
      <div className="card-elevated p-12 text-center">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto" />
        <p className="text-muted-foreground mt-4">No data available for analytics</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Time Series Chart */}
      <div className="card-elevated p-6">
        <h3 className="font-semibold flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-primary" />
          Event Trends (Last 12 Hours)
        </h3>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <LineChart data={timeSeriesData}>
            <XAxis dataKey="hour" />
            <YAxis />
            <ChartTooltip content={<ChartTooltipContent />} />
              <Line
              type="monotone"
              dataKey="low"
              stroke="#10b981"
              strokeWidth={2}
              name="Low Risk"
            />
            <Line
              type="monotone"
              dataKey="medium"
              stroke="#f59e0b"
              strokeWidth={2}
              name="Medium Risk"
            />
            <Line
              type="monotone"
              dataKey="high"
              stroke="#ef4444"
              strokeWidth={2}
              name="High Risk"
            />
          </LineChart>
        </ChartContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Risk Distribution Pie Chart */}
        <div className="card-elevated p-6">
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            Risk Distribution
          </h3>
          <ChartContainer config={chartConfig} className="h-[250px]">
            <PieChart>
              <Pie
                data={riskDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {riskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <ChartTooltip content={<ChartTooltipContent />} />
            </PieChart>
          </ChartContainer>
        </div>

        {/* Top Actions Bar Chart */}
        <div className="card-elevated p-6">
          <h3 className="font-semibold flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            Top Actions
          </h3>
          <ChartContainer config={chartConfig} className="h-[250px]">
            <BarChart data={topActions} layout="vertical">
              <XAxis type="number" />
              <YAxis dataKey="action" type="category" width={120} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={4} />
            </BarChart>
          </ChartContainer>
        </div>
      </div>
    </div>
  );
}
