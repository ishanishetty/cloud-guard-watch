import { History, Clock, User, Zap } from "lucide-react";
import { IAMEvent } from "@/types/event";
import { RiskBadge } from "./RiskBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface EventHistoryProps {
  events: IAMEvent[];
}

export function EventHistory({ events }: EventHistoryProps) {
  if (events.length === 0) {
    return (
      <div className="card-elevated p-12 text-center">
        <div className="w-12 h-12 rounded-full bg-muted mx-auto flex items-center justify-center">
          <History className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-medium mt-4">No Events Yet</h3>
        <p className="text-muted-foreground text-sm mt-1">
          Analyzed events will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          Event History
        </h3>
        <span className="text-sm text-muted-foreground">
          {events.length} event{events.length !== 1 ? "s" : ""} recorded
        </span>
      </div>

      <div className="card-elevated overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[180px]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Time
                </div>
              </TableHead>
              <TableHead>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  User
                </div>
              </TableHead>
              <TableHead>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Action
                </div>
              </TableHead>
              <TableHead className="text-right">Risk Level</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((event, index) => (
              <TableRow
                key={event.id || index}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <TableCell className="font-mono text-sm text-muted-foreground">
                  {new Date(event.time).toLocaleString()}
                </TableCell>
                <TableCell className="font-medium truncate max-w-[200px]">
                  {event.user}
                </TableCell>
                <TableCell className="truncate max-w-[200px]">
                  {event.action}
                </TableCell>
                <TableCell className="text-right">
                  <RiskBadge level={event.riskLevel} size="sm" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
