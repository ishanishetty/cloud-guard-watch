import { useState, useEffect } from "react";
import { Header } from "@/components/dashboard/Header";
import { Navigation } from "@/components/dashboard/Navigation";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { AnalyzeEvent } from "@/components/dashboard/AnalyzeEvent";
import { EventHistory } from "@/components/dashboard/EventHistory";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { EventFilters } from "@/components/dashboard/EventFilters";
import { UserActivityProfile } from "@/components/dashboard/UserActivityProfile";
import { IAMEvent } from "@/types/event";
import { useRealtimeEvents } from "@/hooks/useRealtimeEvents";

const REALTIME_STORAGE_KEY = "iam-realtime-enabled";

const Index = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [events, setEvents] = useState<IAMEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<IAMEvent[]>([]);
  const [realtimeEnabled, setRealtimeEnabled] = useState(() => {
    // Load from localStorage on mount
    const saved = localStorage.getItem(REALTIME_STORAGE_KEY);
    return saved === "true";
  });

  const handleEventAnalyzed = (event: IAMEvent) => {
    setEvents((prev) => [event, ...prev]);
    setFilteredEvents((prev) => [event, ...prev]);
  };

  // Update filtered events when events change
  useEffect(() => {
    setFilteredEvents(events);
  }, [events]);

  // Save realtime preference to localStorage
  useEffect(() => {
    localStorage.setItem(REALTIME_STORAGE_KEY, realtimeEnabled.toString());
  }, [realtimeEnabled]);

  // Use real-time monitoring hook
  useRealtimeEvents({
    enabled: realtimeEnabled,
    interval: 5000, // 5 seconds between events
    onEventAnalyzed: handleEventAnalyzed,
  });

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardOverview events={events} />;
      case "analyze":
        return <AnalyzeEvent onEventAnalyzed={handleEventAnalyzed} />;
      case "history":
        return (
          <div className="space-y-6">
            <EventFilters
              events={events}
              onFilteredEventsChange={setFilteredEvents}
            />
            <EventHistory events={filteredEvents} />
          </div>
        );
      case "alerts":
        return <AlertsPanel events={events} />;
      case "users":
        return <UserActivityProfile events={events} />;
      default:
        return <DashboardOverview events={events} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        realtimeEnabled={realtimeEnabled}
        onRealtimeToggle={setRealtimeEnabled}
      />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="container mx-auto px-6 py-8">
        {renderContent()}
      </main>
      <footer className="border-t border-border mt-auto">
        <div className="container mx-auto px-6 py-4">
          <p className="text-sm text-muted-foreground text-center">
            Cloud-Based IAM Anomaly Detection System • Academic Project Demo
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
