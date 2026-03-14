import { Shield, Cloud } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface HeaderProps {
  realtimeEnabled: boolean;
  onRealtimeToggle: (enabled: boolean) => void;
}

export function Header({ realtimeEnabled, onRealtimeToggle }: HeaderProps) {
  return (
    <header className="gradient-header text-primary-foreground">
      <div className="container mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary-foreground/10 backdrop-blur-sm">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
                IAM Anomaly Detection Dashboard
                <Cloud className="w-5 h-5 opacity-70" />
              </h1>
              <p className="text-primary-foreground/80 text-sm mt-0.5">
                Cloud-based real-time identity threat monitoring
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-primary-foreground/10 backdrop-blur-sm px-4 py-2 rounded-lg">
            <Label
              htmlFor="realtime-toggle"
              className="text-sm font-medium cursor-pointer text-primary-foreground/90"
            >
              Real-time Monitoring
            </Label>
            <Switch
              id="realtime-toggle"
              checked={realtimeEnabled}
              onCheckedChange={onRealtimeToggle}
            />
            {realtimeEnabled && (
              <span className="flex items-center gap-1.5 text-xs text-primary-foreground/80">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Active
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
