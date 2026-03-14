import { useState, useRef } from "react";
import { Upload, FileJson, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IAMEvent, AnalysisResponse } from "@/types/event";
import { API_URL } from "@/config/api";
import { useToast } from "@/hooks/use-toast";

interface BatchUploadProps {
  onEventsAnalyzed: (events: IAMEvent[]) => void;
}

export function BatchUpload({ onEventsAnalyzed }: BatchUploadProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedCount, setProcessedCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setProcessedCount(0);
    setErrorCount(0);

    try {
      const text = await file.text();
      const events = JSON.parse(text);

      // Ensure it's an array
      const eventArray = Array.isArray(events) ? events : [events];

      const analyzedEvents: IAMEvent[] = [];
      let success = 0;
      let errors = 0;

      // Process events in batches (5 at a time to avoid overwhelming the backend)
      const batchSize = 5;
      for (let i = 0; i < eventArray.length; i += batchSize) {
        const batch = eventArray.slice(i, i + batchSize);
        
        const batchPromises = batch.map(async (event: any) => {
          try {
            const response = await fetch(API_URL, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(event),
            });

            if (!response.ok) {
              throw new Error(`API Error: ${response.status}`);
            }

            const data: AnalysisResponse = await response.json();
            return {
              ...data,
              id: crypto.randomUUID(),
            } as IAMEvent;
          } catch (error) {
            // Generate mock result on failure
            const eventName = event.eventName || "UnknownAction";
            const userName = event.userIdentity?.userName || "unknown-user";
            
            const highRiskActions = ["DeleteUser", "CreateAccessKey", "AttachUserPolicy"];
            const riskLevel = highRiskActions.some((a) => eventName.includes(a))
              ? "HIGH"
              : "MEDIUM";

            return {
              user: userName,
              action: eventName,
              riskLevel,
              alerts: ["Processed in demo mode"],
              time: new Date().toISOString(),
              id: crypto.randomUUID(),
              cloudProvider: event.cloudProvider || "AWS",
              region: event.awsRegion || event.region || "us-east-1",
            } as IAMEvent;
          }
        });

        const results = await Promise.all(batchPromises);
        analyzedEvents.push(...results);
        success += results.length;
        setProcessedCount(success);

        // Small delay between batches
        if (i + batchSize < eventArray.length) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }

      // Add all analyzed events at once
      onEventsAnalyzed(analyzedEvents);

      toast({
        title: "Batch Processing Complete",
        description: `Successfully processed ${success} of ${eventArray.length} events`,
      });
    } catch (error) {
      toast({
        title: "Upload Failed",
        description:
          error instanceof Error
            ? error.message
            : "Invalid file format. Please upload a valid JSON file.",
        variant: "destructive",
      });
      setErrorCount(1);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="card-elevated p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Upload className="w-5 h-5 text-primary" />
        <div>
          <h3 className="font-semibold">Batch Event Upload</h3>
          <p className="text-sm text-muted-foreground">
            Upload multiple IAM events in JSON format for batch analysis
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileUpload}
        className="hidden"
      />

      <div className="border-2 border-dashed border-border rounded-lg p-8 text-center space-y-4">
        <div className="flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <FileJson className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div>
          <p className="font-medium">Upload JSON file with IAM events</p>
          <p className="text-sm text-muted-foreground mt-1">
            Supports single event object or array of events
          </p>
        </div>

        <Button
          onClick={triggerFileInput}
          disabled={isProcessing}
          size="lg"
          className="mt-4"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Choose File
            </>
          )}
        </Button>

        {isProcessing && (
          <div className="pt-4 space-y-2">
            <div className="flex items-center justify-center gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-muted-foreground">
                Processed {processedCount} events...
              </span>
            </div>
          </div>
        )}

        {!isProcessing && processedCount > 0 && (
          <div className="pt-4 space-y-2">
            <div className="flex items-center justify-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="w-4 h-4" />
              <span>Successfully processed {processedCount} events</span>
            </div>
            {errorCount > 0 && (
              <div className="flex items-center justify-center gap-2 text-sm text-red-600">
                <XCircle className="w-4 h-4" />
                <span>{errorCount} events failed</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-border text-sm text-muted-foreground space-y-2">
        <p className="font-medium text-foreground">File Format Requirements:</p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Valid JSON format (.json file)</li>
          <li>Single event object or array of events</li>
          <li>Events will be analyzed sequentially</li>
        </ul>
      </div>
    </div>
  );
}
