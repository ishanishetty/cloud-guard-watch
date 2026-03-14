import { useState } from "react";
import { Send, Code2, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { API_URL, SAMPLE_EVENT } from "@/config/api";
import { IAMEvent, AnalysisResponse } from "@/types/event";
import { RiskBadge } from "./RiskBadge";
import { BatchUpload } from "./BatchUpload";
import { useToast } from "@/hooks/use-toast";

interface AnalyzeEventProps {
  onEventAnalyzed: (event: IAMEvent) => void;
}

export function AnalyzeEvent({ onEventAnalyzed }: AnalyzeEventProps) {
  const [jsonInput, setJsonInput] = useState(
    JSON.stringify(SAMPLE_EVENT, null, 2)
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      // Validate JSON format
      const parsedInput = JSON.parse(jsonInput);

      /**
       * BACKEND INTEGRATION POINT
       * 
       * This is where the POST request to the backend API happens.
       * Replace API_URL in src/config/api.ts with your actual backend URL.
       * 
       * Expected response format:
       * {
       *   user: string,
       *   action: string,
       *   riskLevel: "LOW" | "MEDIUM" | "HIGH",
       *   alerts: string[],
       *   time: string
       * }
       */
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsedInput),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data: AnalysisResponse = await response.json();
      setResult(data);

      // Add to event history
      const eventWithId: IAMEvent = {
        ...data,
        id: crypto.randomUUID(),
      };
      onEventAnalyzed(eventWithId);

      toast({
        title: "Analysis Complete",
        description: `Risk Level: ${data.riskLevel}`,
      });
    } catch (err) {
      const message =
        err instanceof SyntaxError
          ? "Invalid JSON format. Please check your input."
          : err instanceof Error
          ? err.message
          : "An unexpected error occurred";
      
      setError(message);
      
      // For demo purposes when backend is not available, generate mock result
      if (message.includes("API Error") || message.includes("Failed to fetch")) {
        const mockResult = generateMockResult(jsonInput);
        setResult(mockResult);
        onEventAnalyzed({ ...mockResult, id: crypto.randomUUID() });
        setError(null);
        toast({
          title: "Demo Mode",
          description: "Using simulated analysis (backend not connected)",
        });
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateMockResult = (input: string): AnalysisResponse => {
    try {
      const parsed = JSON.parse(input);
      const eventName = parsed.eventName || "UnknownAction";
      const userName = parsed.userIdentity?.userName || "unknown-user";
      
      // Simulate risk analysis based on event type
      const highRiskActions = ["DeleteUser", "CreateAccessKey", "AttachUserPolicy", "DeleteRole"];
      const mediumRiskActions = ["UpdateAccessKey", "CreateRole", "PutUserPolicy"];
      
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" = "LOW";
      const alerts: string[] = [];

      if (highRiskActions.some(a => eventName.includes(a))) {
        riskLevel = "HIGH";
        alerts.push("Sensitive IAM action detected");
        alerts.push("Action involves credential management");
      } else if (mediumRiskActions.some(a => eventName.includes(a))) {
        riskLevel = "MEDIUM";
        alerts.push("Elevated privilege action detected");
      }

      if (parsed.sourceIPAddress?.startsWith("203.")) {
        alerts.push("Request from external IP address");
        if (riskLevel === "LOW") riskLevel = "MEDIUM";
      }

      return {
        user: userName,
        action: eventName,
        riskLevel,
        alerts: alerts.length > 0 ? alerts : ["No anomalies detected"],
        time: new Date().toISOString(),
      };
    } catch {
      return {
        user: "unknown",
        action: "ParseError",
        riskLevel: "LOW",
        alerts: ["Could not parse event"],
        time: new Date().toISOString(),
      };
    }
  };

  const loadSampleEvent = () => {
    setJsonInput(JSON.stringify(SAMPLE_EVENT, null, 2));
    setResult(null);
    setError(null);
  };

  const handleBatchEvents = (events: IAMEvent[]) => {
    events.forEach((event) => {
      onEventAnalyzed(event);
    });
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="single" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="single">Single Event</TabsTrigger>
          <TabsTrigger value="batch">Batch Upload</TabsTrigger>
        </TabsList>
        
        <TabsContent value="single" className="mt-6">
          <div className="grid lg:grid-cols-2 gap-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">IAM Event JSON</h3>
          </div>
          <Button variant="outline" size="sm" onClick={loadSampleEvent}>
            Load Sample
          </Button>
        </div>
        
        <Textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder="Paste your IAM event JSON here..."
          className="font-mono text-sm min-h-[400px] bg-secondary/30 resize-none"
        />
        
        <Button
          onClick={handleAnalyze}
          disabled={isAnalyzing || !jsonInput.trim()}
          className="w-full"
          size="lg"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Analyze Event
            </>
          )}
        </Button>
      </div>

      {/* Result Section */}
      <div className="space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-primary" />
          Analysis Result
        </h3>

        {error && (
          <div className="card-elevated p-4 border-destructive/50 bg-destructive/5 animate-fade-in">
            <div className="flex items-start gap-3">
              <XCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-destructive">Analysis Error</p>
                <p className="text-sm text-muted-foreground mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {result && (
          <div className="card-elevated p-6 animate-slide-up space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Risk Assessment</p>
                <div className="mt-2">
                  <RiskBadge level={result.riskLevel} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Analyzed At</p>
                <p className="text-sm font-medium mt-1">
                  {new Date(result.time).toLocaleTimeString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div>
                <p className="text-sm text-muted-foreground">User</p>
                <p className="font-medium mt-1 truncate" title={result.user}>
                  {result.user}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Action</p>
                <p className="font-medium mt-1 truncate" title={result.action}>
                  {result.action}
                </p>
              </div>
            </div>

            {result.alerts.length > 0 && (
              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground mb-2">Alerts</p>
                <ul className="space-y-1.5">
                  {result.alerts.map((alert, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-sm"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                          result.riskLevel === "HIGH"
                            ? "bg-risk-high"
                            : result.riskLevel === "MEDIUM"
                            ? "bg-risk-medium"
                            : "bg-risk-low"
                        }`}
                      />
                      {alert}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!result && !error && (
          <div className="card-elevated p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-muted mx-auto flex items-center justify-center">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mt-4">
              Submit an IAM event to see the analysis result
            </p>
          </div>
        )}
          </div>
        </div>
      </TabsContent>
      
      <TabsContent value="batch" className="mt-6">
        <BatchUpload onEventsAnalyzed={handleBatchEvents} />
      </TabsContent>
    </Tabs>
    </div>
  );
}

function Search(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
