import { useState } from "react";
import { Download, FileJson, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IAMEvent } from "@/types/event";
import { useToast } from "@/hooks/use-toast";

interface ExportPanelProps {
  events: IAMEvent[];
}

export function ExportPanel({ events }: ExportPanelProps) {
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const exportToJSON = () => {
    setIsExporting(true);
    try {
      const dataStr = JSON.stringify(events, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `iam-events-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Export Successful",
        description: `Exported ${events.length} events to JSON`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export events",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportToCSV = () => {
    setIsExporting(true);
    try {
      // CSV headers
      const headers = ["Time", "User", "Action", "Risk Level", "Alerts", "Provider", "Region"];
      
      // CSV rows
      const rows = events.map((event) => [
        new Date(event.time).toISOString(),
        event.user,
        event.action,
        event.riskLevel,
        event.alerts.join("; "),
        event.cloudProvider || "N/A",
        event.region || "N/A",
      ]);

      // Combine headers and rows
      const csvContent = [
        headers.join(","),
        ...rows.map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
        ),
      ].join("\n");

      const dataBlob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `iam-events-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Export Successful",
        description: `Exported ${events.length} events to CSV`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export events",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  if (events.length === 0) {
    return (
      <div className="card-elevated p-8 text-center">
        <Download className="w-10 h-10 text-muted-foreground mx-auto" />
        <p className="text-muted-foreground mt-4">No events to export</p>
      </div>
    );
  }

  return (
    <div className="card-elevated p-6 space-y-4">
      <div>
        <h3 className="font-semibold flex items-center gap-2 mb-1">
          <Download className="w-5 h-5 text-primary" />
          Export Events
        </h3>
        <p className="text-sm text-muted-foreground">
          Export {events.length} event{events.length !== 1 ? "s" : ""} in various formats
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Button
          onClick={exportToJSON}
          disabled={isExporting}
          variant="outline"
          className="h-auto py-4 flex-col items-start"
        >
          <div className="flex items-center gap-3 w-full">
            <FileJson className="w-5 h-5 text-primary" />
            <div className="text-left flex-1">
              <div className="font-medium">Export as JSON</div>
              <div className="text-xs text-muted-foreground">
                Machine-readable format
              </div>
            </div>
          </div>
        </Button>

        <Button
          onClick={exportToCSV}
          disabled={isExporting}
          variant="outline"
          className="h-auto py-4 flex-col items-start"
        >
          <div className="flex items-center gap-3 w-full">
            <FileSpreadsheet className="w-5 h-5 text-primary" />
            <div className="text-left flex-1">
              <div className="font-medium">Export as CSV</div>
              <div className="text-xs text-muted-foreground">
                Excel-compatible format
              </div>
            </div>
          </div>
        </Button>
      </div>

      <div className="pt-4 border-t border-border">
        <div className="flex items-start gap-3 text-sm">
          <CheckCircle2 className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <div className="text-muted-foreground">
            <p className="font-medium mb-1">Export includes:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>All event details and timestamps</li>
              <li>Risk levels and alerts</li>
              <li>Cloud provider and region information</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
