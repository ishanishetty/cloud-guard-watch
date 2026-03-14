import { useMemo } from "react";
import { IAMEvent } from "@/types/event";
import { Users, Activity, AlertTriangle, Clock } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RiskBadge } from "./RiskBadge";

interface UserActivityProfileProps {
  events: IAMEvent[];
}

interface UserProfile {
  user: string;
  totalEvents: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  lastActivity: string;
  topActions: string[];
}

export function UserActivityProfile({ events }: UserActivityProfileProps) {
  const userProfiles = useMemo(() => {
    const profiles: Record<string, UserProfile> = {};

    events.forEach((event) => {
      if (!profiles[event.user]) {
        profiles[event.user] = {
          user: event.user,
          totalEvents: 0,
          highRiskCount: 0,
          mediumRiskCount: 0,
          lowRiskCount: 0,
          lastActivity: event.time,
          topActions: [],
        };
      }

      const profile = profiles[event.user];
      profile.totalEvents++;

      if (event.riskLevel === "HIGH") profile.highRiskCount++;
      else if (event.riskLevel === "MEDIUM") profile.mediumRiskCount++;
      else profile.lowRiskCount++;

      if (new Date(event.time) > new Date(profile.lastActivity)) {
        profile.lastActivity = event.time;
      }

      if (!profile.topActions.includes(event.action)) {
        profile.topActions.push(event.action);
      }
    });

    // Limit top actions to 3
    Object.values(profiles).forEach((profile) => {
      profile.topActions = profile.topActions.slice(0, 3);
    });

    return Object.values(profiles).sort((a, b) => b.totalEvents - a.totalEvents);
  }, [events]);

  if (userProfiles.length === 0) {
    return (
      <div className="card-elevated p-12 text-center">
        <Users className="w-12 h-12 text-muted-foreground mx-auto" />
        <p className="text-muted-foreground mt-4">No user activity data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          User Activity Profiles
        </h3>
        <span className="text-sm text-muted-foreground">
          {userProfiles.length} unique user{userProfiles.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="card-elevated overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>User</TableHead>
              <TableHead className="text-center">
                <Activity className="w-4 h-4 inline mr-1" />
                Total
              </TableHead>
              <TableHead className="text-center">
                <AlertTriangle className="w-4 h-4 inline mr-1 text-red-600" />
                High Risk
              </TableHead>
              <TableHead className="text-center">
                <AlertTriangle className="w-4 h-4 inline mr-1 text-yellow-600" />
                Medium
              </TableHead>
              <TableHead className="text-center">
                <Activity className="w-4 h-4 inline mr-1 text-green-600" />
                Low
              </TableHead>
              <TableHead>Top Actions</TableHead>
              <TableHead>
                <Clock className="w-4 h-4 inline mr-1" />
                Last Activity
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {userProfiles.map((profile, index) => (
              <TableRow
                key={profile.user}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <TableCell className="font-medium">{profile.user}</TableCell>
                <TableCell className="text-center">{profile.totalEvents}</TableCell>
                <TableCell className="text-center">
                  {profile.highRiskCount > 0 ? (
                    <span className="text-red-600 font-semibold">
                      {profile.highRiskCount}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </TableCell>
                <TableCell className="text-center">
                  {profile.mediumRiskCount > 0 ? (
                    <span className="text-yellow-600 font-semibold">
                      {profile.mediumRiskCount}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </TableCell>
                <TableCell className="text-center">
                  <span className="text-green-600">{profile.lowRiskCount}</span>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {profile.topActions.map((action, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-secondary px-2 py-0.5 rounded"
                      >
                        {action}
                      </span>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(profile.lastActivity).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
