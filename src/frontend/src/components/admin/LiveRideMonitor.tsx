import { getAllBookings } from "@/api/bikeApi";
import type { Booking } from "@/types";
import { Activity, AlertCircle, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

function formatDuration(startTime: number): string {
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getRideRowClass(startTime: number): string {
  const hours = (Date.now() - startTime) / 3600000;
  if (hours > 3) return "bg-destructive/5 border-l-2 border-l-destructive";
  if (hours > 2) return "bg-amber-50 border-l-2 border-l-amber-400";
  return "";
}

function estimateFare(startTime: number, rate: number): string {
  const mins = (Date.now() - startTime) / 60000;
  const fare = Math.ceil(mins / 30) * rate;
  return `₹${fare}`;
}

interface RideRowProps {
  booking: Booking;
}

function RideRow({ booking }: RideRowProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const startTime = booking.startTime ?? Date.now();
  const rowClass = getRideRowClass(startTime);

  return (
    <tr
      className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${rowClass}`}
      data-ocid={`ride-row-${booking.bookingId}`}
    >
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
        {booking.bookingId.slice(0, 8)}…
      </td>
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
        {booking.userId.slice(0, 8)}…
      </td>
      <td className="px-4 py-3 text-sm text-foreground">{booking.stationId}</td>
      <td className="px-4 py-3">
        <span
          className={`text-xs font-semibold px-2 py-1 rounded-full capitalize
          ${booking.bikeType === "ebike" ? "bg-blue-100 text-blue-700" : "bg-primary/10 text-primary"}`}
        >
          {booking.bikeType}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {startTime
          ? new Date(startTime).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "—"}
      </td>
      <td className="px-4 py-3 font-mono text-sm font-semibold text-foreground tabular-nums">
        {formatDuration(startTime)}
      </td>
      <td className="px-4 py-3 text-right font-semibold text-foreground">
        {estimateFare(startTime, booking.bikeRate)}
      </td>
    </tr>
  );
}

export function LiveRideMonitor() {
  const [rides, setRides] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(Date.now());

  const fetchRides = useCallback(async () => {
    try {
      const all = await getAllBookings();
      setRides(all.filter((b) => b.status === "active"));
      setLastRefresh(Date.now());
    } catch {
      toast.error("Failed to fetch rides");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRides();
    const id = setInterval(fetchRides, 10000);
    return () => clearInterval(id);
  }, [fetchRides]);

  const secondsAgo = Math.floor((Date.now() - lastRefresh) / 1000);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-xl text-sm font-semibold">
            <span className="w-2 h-2 rounded-full bg-primary animate-blink" />
            {rides.length} Active Rides
          </div>
          <span className="text-xs text-muted-foreground">
            Refreshed {secondsAgo}s ago
          </span>
        </div>
        <button
          type="button"
          onClick={fetchRides}
          data-ocid="refresh-rides-btn"
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-card text-sm hover:bg-muted transition-smooth"
        >
          <RefreshCw className="w-4 h-4 text-muted-foreground" />
          Refresh
        </button>
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-amber-200 border border-amber-400" />
          <span className="text-muted-foreground">Over 2 hours</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-destructive/20 border border-destructive" />
          <span className="text-muted-foreground">Over 3 hours</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {(["a", "b", "c"] as const).map((k) => (
              <div key={k} className="h-12 skeleton rounded-xl" />
            ))}
          </div>
        ) : rides.length === 0 ? (
          <div className="py-16 flex flex-col items-center gap-3 text-center">
            <Activity className="w-10 h-10 text-muted-foreground/30" />
            <p className="text-muted-foreground text-sm font-medium">
              No active rides right now
            </p>
            <p className="text-xs text-muted-foreground">
              Auto-refreshes every 10 seconds
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Ride ID
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    User
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Station
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Type
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Started
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Duration
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Est. Fare
                  </th>
                </tr>
              </thead>
              <tbody>
                {rides.map((b) => (
                  <RideRow key={b.bookingId} booking={b} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Warning for long rides */}
      {rides.some((b) => b.startTime && Date.now() - b.startTime > 7200000) && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800">
            Some rides have exceeded 2 hours. Consider reaching out to the
            users.
          </p>
        </div>
      )}
    </div>
  );
}
