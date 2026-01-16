import { Shield, Cloud } from "lucide-react";

export function Header() {
  return (
    <header className="gradient-header text-primary-foreground">
      <div className="container mx-auto px-6 py-6">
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
      </div>
    </header>
  );
}
