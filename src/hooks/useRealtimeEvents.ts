import { useEffect, useRef, useCallback } from "react";
import { API_URL } from "@/config/api";
import { IAMEvent, AnalysisResponse, CloudProvider } from "@/types/event";
import { useToast } from "@/hooks/use-toast";

interface UseRealtimeEventsOptions {
  enabled: boolean;
  interval?: number; // milliseconds between events
  onEventAnalyzed: (event: IAMEvent) => void;
}

/**
 * Generates a random sample IAM event for real-time monitoring
 */
function generateRandomEvent() {
  const users = ["admin", "developer", "ops-team", "auditor", "service-account"];
  const actions = [
    "CreateUser",
    "DeleteUser",
    "CreateAccessKey",
    "UpdateAccessKey",
    "AttachUserPolicy",
    "DetachUserPolicy",
    "CreateRole",
    "DeleteRole",
    "PutUserPolicy",
    "GetUser",
  ];
  const ips = ["192.168.1.100", "203.0.113.0", "198.51.100.0", "10.0.0.50"];
  const providers: Array<"AWS" | "Azure" | "GCP"> = ["AWS", "Azure", "GCP"];
  const regions = {
    AWS: ["us-east-1", "us-west-2", "eu-west-1", "ap-southeast-1"],
    Azure: ["eastus", "westus2", "northeurope", "southeastasia"],
    GCP: ["us-central1", "europe-west1", "asia-east1", "southamerica-east1"],
  };

  const userName = users[Math.floor(Math.random() * users.length)];
  const action = actions[Math.floor(Math.random() * actions.length)];
  const sourceIP = ips[Math.floor(Math.random() * ips.length)];
  const provider = providers[Math.floor(Math.random() * providers.length)];
  const region = regions[provider][Math.floor(Math.random() * regions[provider].length)];

  return {
    eventVersion: "1.08",
    userIdentity: {
      type: "IAMUser",
      principalId: `AIDACKCEVSQ6C2${Math.random().toString(36).substring(7)}`,
      arn: `arn:aws:iam::123456789012:user/${userName}`,
      accountId: "123456789012",
      userName: userName,
    },
    eventTime: new Date().toISOString(),
    eventSource: "iam.amazonaws.com",
    eventName: action,
    awsRegion: region,
    sourceIPAddress: sourceIP,
    userAgent: "aws-cli/2.0.0",
    requestParameters: {
      userName: userName,
      action: action,
    },
    cloudProvider: provider,
    region: region,
  };
}

/**
 * Sends event to backend and returns analysis result
 */
async function sendEventToBackend(event: any): Promise<AnalysisResponse | null> {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(event),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data: AnalysisResponse = await response.json();
    return data;
  } catch (error) {
    // Fallback to mock analysis if backend fails
    return generateMockResult(event);
  }
}

/**
 * Generates mock analysis result when backend is unavailable
 */
function generateMockResult(event: any): AnalysisResponse {
  const eventName = event.eventName || "UnknownAction";
  const userName = event.userIdentity?.userName || "unknown-user";

  // Simulate risk analysis based on event type
  const highRiskActions = ["DeleteUser", "CreateAccessKey", "AttachUserPolicy", "DeleteRole"];
  const mediumRiskActions = ["UpdateAccessKey", "CreateRole", "PutUserPolicy"];

  let riskLevel: "LOW" | "MEDIUM" | "HIGH" = "LOW";
  const alerts: string[] = [];

  if (highRiskActions.some((a) => eventName.includes(a))) {
    riskLevel = "HIGH";
    alerts.push("Sensitive IAM action detected");
    alerts.push("Action involves credential management");
  } else if (mediumRiskActions.some((a) => eventName.includes(a))) {
    riskLevel = "MEDIUM";
    alerts.push("Elevated privilege action detected");
  }

  if (event.sourceIPAddress?.startsWith("203.")) {
    alerts.push("Request from external IP address");
    if (riskLevel === "LOW") riskLevel = "MEDIUM";
  }

  return {
    user: userName,
    action: eventName,
    riskLevel,
    alerts: alerts.length > 0 ? alerts : ["No anomalies detected"],
    time: new Date().toISOString(),
    cloudProvider: event.cloudProvider || "AWS",
    region: event.awsRegion || event.region || "us-east-1",
    sourceIP: event.sourceIPAddress || "N/A",
  };
}

/**
 * Hook for real-time event monitoring
 * Automatically generates and sends events to the backend when enabled
 */
export function useRealtimeEvents({
  enabled,
  interval = 5000, // Default 5 seconds
  onEventAnalyzed,
}: UseRealtimeEventsOptions) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const processEvent = useCallback(async () => {
    if (!enabled) return;

    try {
      // Generate a random event
      const randomEvent = generateRandomEvent();

      // Send to backend
      const result = await sendEventToBackend(randomEvent);

      if (result) {
        // Add to event history
        const eventWithId: IAMEvent = {
          ...result,
          id: crypto.randomUUID(),
        };
        onEventAnalyzed(eventWithId);

        // Show toast for high-risk events
        if (result.riskLevel === "HIGH") {
          toast({
            title: "High-Risk Event Detected",
            description: `${result.user} - ${result.action}`,
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      console.error("Error processing real-time event:", error);
    }
  }, [enabled, onEventAnalyzed, toast]);

  useEffect(() => {
    if (enabled) {
      // Process first event immediately
      processEvent();

      // Set up interval for subsequent events
      intervalRef.current = setInterval(() => {
        processEvent();
      }, interval);
    } else {
      // Clear interval when disabled
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    // Cleanup on unmount or when dependencies change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, interval, processEvent]);
}
