import { useState, useMemo } from "react";
import { IAMEvent, RiskLevel, CloudProvider } from "@/types/event";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface EventFiltersProps {
  events: IAMEvent[];
  onFilteredEventsChange: (filtered: IAMEvent[]) => void;
}

export function EventFilters({ events, onFilteredEventsChange }: EventFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [riskLevel, setRiskLevel] = useState<RiskLevel | "ALL">("ALL");
  const [cloudProvider, setCloudProvider] = useState<CloudProvider | "ALL">("ALL");
  const [userFilter, setUserFilter] = useState("");

  const filteredEvents = useMemo(() => {
    let filtered = [...events];

    // Search query (searches user, action, alerts)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (event) =>
          event.user.toLowerCase().includes(query) ||
          event.action.toLowerCase().includes(query) ||
          event.alerts.some((alert) => alert.toLowerCase().includes(query))
      );
    }

    // Risk level filter
    if (riskLevel !== "ALL") {
      filtered = filtered.filter((event) => event.riskLevel === riskLevel);
    }

    // Cloud provider filter
    if (cloudProvider !== "ALL") {
      filtered = filtered.filter((event) => event.cloudProvider === cloudProvider);
    }

    // User filter
    if (userFilter) {
      const user = userFilter.toLowerCase();
      filtered = filtered.filter((event) => event.user.toLowerCase().includes(user));
    }

    return filtered;
  }, [events, searchQuery, riskLevel, cloudProvider, userFilter]);

  useMemo(() => {
    onFilteredEventsChange(filteredEvents);
  }, [filteredEvents, onFilteredEventsChange]);

  const hasActiveFilters =
    searchQuery || riskLevel !== "ALL" || cloudProvider !== "ALL" || userFilter;

  const clearFilters = () => {
    setSearchQuery("");
    setRiskLevel("ALL");
    setCloudProvider("ALL");
    setUserFilter("");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">Filters</span>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="w-3 h-3 mr-1" />
            Clear all
          </Button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Risk Level */}
        <Select value={riskLevel} onValueChange={(value) => setRiskLevel(value as RiskLevel | "ALL")}>
          <SelectTrigger>
            <SelectValue placeholder="Risk Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Risk Levels</SelectItem>
            <SelectItem value="LOW">Low Risk</SelectItem>
            <SelectItem value="MEDIUM">Medium Risk</SelectItem>
            <SelectItem value="HIGH">High Risk</SelectItem>
          </SelectContent>
        </Select>

        {/* Cloud Provider */}
        <Select
          value={cloudProvider}
          onValueChange={(value) => setCloudProvider(value as CloudProvider | "ALL")}
        >
          <SelectTrigger>
            <SelectValue placeholder="Cloud Provider" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Providers</SelectItem>
            <SelectItem value="AWS">AWS</SelectItem>
            <SelectItem value="Azure">Azure</SelectItem>
            <SelectItem value="GCP">Google Cloud</SelectItem>
          </SelectContent>
        </Select>

        {/* User Filter */}
        <Input
          placeholder="Filter by user..."
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
        />
      </div>

      {hasActiveFilters && (
        <div className="text-sm text-muted-foreground">
          Showing {filteredEvents.length} of {events.length} events
        </div>
      )}
    </div>
  );
}
