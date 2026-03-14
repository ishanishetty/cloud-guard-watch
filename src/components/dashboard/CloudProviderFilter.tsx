import { CloudProvider } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Cloud } from "lucide-react";
import { cn } from "@/lib/utils";

interface CloudProviderFilterProps {
  selectedProvider: CloudProvider | "ALL";
  onProviderChange: (provider: CloudProvider | "ALL") => void;
}

const providers: Array<{ value: CloudProvider | "ALL"; label: string }> = [
  { value: "ALL", label: "All Providers" },
  { value: "AWS", label: "AWS" },
  { value: "Azure", label: "Azure" },
  { value: "GCP", label: "Google Cloud" },
];

export function CloudProviderFilter({
  selectedProvider,
  onProviderChange,
}: CloudProviderFilterProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Cloud className="w-4 h-4 text-muted-foreground" />
      <span className="text-sm text-muted-foreground">Provider:</span>
      {providers.map((provider) => (
        <Button
          key={provider.value}
          variant={selectedProvider === provider.value ? "default" : "outline"}
          size="sm"
          onClick={() => onProviderChange(provider.value)}
          className={cn(
            "h-8",
            selectedProvider === provider.value && "bg-primary text-primary-foreground"
          )}
        >
          {provider.label}
        </Button>
      ))}
    </div>
  );
}
