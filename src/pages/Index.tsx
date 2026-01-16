import { useState } from "react";
import { Header } from "@/components/dashboard/Header";
import { Navigation } from "@/components/dashboard/Navigation";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { AnalyzeEvent } from "@/components/dashboard/AnalyzeEvent";
import { EventHistory } from "@/components/dashboard/EventHistory";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { IAMEvent } from "@/types/event";

const Index = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [events, setEvents] = useState<IAMEvent[]>([]);

  const handleEventAnalyzed = (event: IAMEvent) => {
    setEvents((prev) => [event, ...prev]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardOverview events={events} />;
      case "analyze":
        return <AnalyzeEvent onEventAnalyzed={handleEventAnalyzed} />;
      case "history":
        return <EventHistory events={events} />;
      case "alerts":
        return <AlertsPanel events={events} />;
      default:
        return <DashboardOverview events={events} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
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
