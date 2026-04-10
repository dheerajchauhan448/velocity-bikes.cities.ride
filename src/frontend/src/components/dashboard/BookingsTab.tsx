import { cancelBooking, getUserBookings } from "@/api/bikeApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Booking, BookingStatus } from "@/types";
import {
  AlertTriangle,
  Bike,
  CalendarX,
  CheckCircle,
  Clock,
} from "lucide-react";
import { useEffect, useState } from "react";

type FilterTab = "active" | "completed" | "cancelled";

const BIKE_ICONS: Record<string, string> = {
  standard: "🚲",
  ebike: "⚡",
  sport: "🏎️",
};

function statusConfig(status: BookingStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case "active":
      return {
        label: "Active",
        className: "bg-primary/10 text-primary border-primary/30",
      };
    case "completed":
      return {
        label: "Completed",
        className: "bg-secondary text-secondary-foreground border-secondary/50",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        className: "bg-destructive/10 text-destructive border-destructive/30",
      };
    case "pendingPayment":
      return {
        label: "Pending",
        className: "bg-yellow-100 text-yellow-700 border-yellow-300",
      };
  }
}

function BookingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="p-4 border border-border rounded-xl space-y-2">
          <Skeleton className="h-4 w-2/5 rounded" />
          <Skeleton className="h-3 w-3/5 rounded" />
          <Skeleton className="h-3 w-1/4 rounded" />
        </div>
      ))}
    </div>
  );
}

function BookingCard({
  booking,
  onCancel,
  cancelling,
}: {
  booking: Booking;
  onCancel: (id: string) => void;
  cancelling: string | null;
}) {
  const cfg = statusConfig(booking.status);
  const fare =
    booking.actualFare !== undefined
      ? booking.actualFare
      : booking.estimatedFare;
  const date = new Date(booking.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = new Date(booking.createdAt).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      data-ocid="booking-row"
      className="bg-card border border-border rounded-xl p-4 hover:shadow-sm transition-smooth group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-lg flex-shrink-0">
            {BIKE_ICONS[booking.bikeType] ?? "🚲"}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold text-foreground truncate">
                {booking.stationId}
              </p>
              <Badge
                variant="outline"
                className={`text-[10px] h-5 px-1.5 ${cfg.className}`}
              >
                {cfg.label}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground capitalize mt-0.5">
              {booking.bikeType} bike · ₹{fare.toFixed(0)} ·{" "}
              {booking.estimatedDuration} min
            </p>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>
                {date} {time}
              </span>
            </div>
          </div>
        </div>

        {booking.status === "active" && (
          <Button
            size="sm"
            variant="destructive"
            className="flex-shrink-0 h-8 text-xs"
            data-ocid="cancel-booking-btn"
            onClick={() => onCancel(booking.bookingId)}
            disabled={cancelling === booking.bookingId}
          >
            {cancelling === booking.bookingId ? (
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin-slow" />
                Cancelling…
              </span>
            ) : (
              <>
                <CalendarX className="w-3 h-3 mr-1" />
                Cancel
              </>
            )}
          </Button>
        )}
      </div>

      {booking.cancellationFee > 0 && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-destructive">
          <AlertTriangle className="w-3 h-3" />
          Cancellation fee: ₹{booking.cancellationFee}
        </div>
      )}
    </div>
  );
}

const FILTER_LABELS: {
  id: FilterTab;
  label: string;
  icon: React.ElementType;
}[] = [
  { id: "active", label: "Active", icon: Bike },
  { id: "completed", label: "Completed", icon: CheckCircle },
  { id: "cancelled", label: "Cancelled", icon: CalendarX },
];

export function BookingsTab() {
  const [filter, setFilter] = useState<FilterTab>("active");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    getUserBookings()
      .then(setBookings)
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleCancel(bookingId: string) {
    setCancelling(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.bookingId === bookingId ? updated : b)),
      );
    } catch {
      // silently fail
    } finally {
      setCancelling(null);
    }
  }

  const filtered = bookings.filter((b) => {
    if (filter === "active")
      return b.status === "active" || b.status === "pendingPayment";
    return b.status === filter;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          My Bookings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your bike bookings
        </p>
      </div>

      {/* Filter tabs */}
      <div
        className="flex gap-1 bg-muted/60 rounded-xl p-1 w-fit"
        role="tablist"
      >
        {FILTER_LABELS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            data-ocid={`booking-filter-${id}`}
            onClick={() => setFilter(id)}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-smooth
              ${filter === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
            {!loading && (
              <span
                className={`text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center
                  ${filter === id ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
              >
                {
                  bookings.filter((b) => {
                    if (id === "active")
                      return (
                        b.status === "active" || b.status === "pendingPayment"
                      );
                    return b.status === id;
                  }).length
                }
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <BookingSkeleton />
      ) : filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 gap-3 text-center"
          data-ocid={`empty-bookings-${filter}`}
        >
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <Bike className="w-7 h-7 text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm">
              No {filter} bookings
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {filter === "active"
                ? "Find a station and book a ride!"
                : `Your ${filter} bookings will appear here.`}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => (
            <BookingCard
              key={booking.bookingId}
              booking={booking}
              onCancel={handleCancel}
              cancelling={cancelling}
            />
          ))}
        </div>
      )}
    </div>
  );
}
