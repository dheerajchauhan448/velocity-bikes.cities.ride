import { getUserRides } from "@/api/bikeApi";
import { Skeleton } from "@/components/ui/skeleton";
import type { Booking } from "@/types";
import {
  Check,
  Copy,
  Flame,
  Leaf,
  MapPin,
  Route,
  Timer,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";

function RideSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="p-5 border border-border rounded-xl space-y-3">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-1/3 rounded" />
            <Skeleton className="h-4 w-1/5 rounded" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((j) => (
              <Skeleton key={j} className="h-12 rounded-lg" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TxId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  const short = `${id.slice(0, 8)}…${id.slice(-4)}`;

  function copy() {
    navigator.clipboard.writeText(id).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <button
      type="button"
      onClick={copy}
      data-ocid="copy-txid"
      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors group"
      title={id}
    >
      <span className="font-mono">{short}</span>
      {copied ? (
        <Check className="w-3 h-3 text-primary" />
      ) : (
        <Copy className="w-3 h-3 opacity-60 group-hover:opacity-100" />
      )}
    </button>
  );
}

function RideCard({ ride }: { ride: Booking }) {
  const date = new Date(ride.createdAt).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const durationMins = ride.estimatedDuration;
  const hours = Math.floor(durationMins / 60);
  const mins = durationMins % 60;
  const durationLabel = hours > 0 ? `${hours}h ${mins}m` : `${mins} min`;

  const distance = (ride.distanceCovered ?? 0).toFixed(1);
  const fare = ride.actualFare ?? ride.estimatedFare;
  const calories = ride.caloriesBurned ?? 0;
  const co2 = (ride.co2Saved ?? 0).toFixed(2);

  const stats = [
    { icon: Route, label: "Distance", value: `${distance} km` },
    { icon: Timer, label: "Duration", value: durationLabel },
    { icon: Flame, label: "Calories", value: `${calories} kcal` },
    { icon: Leaf, label: "CO₂ Saved", value: `${co2} kg` },
  ];

  return (
    <div
      data-ocid="ride-row"
      className="bg-card border border-border rounded-xl p-5 hover:shadow-sm transition-smooth"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              {ride.stationId}
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {ride.bikeType} bike
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-base font-display font-bold text-foreground">
            ₹{fare.toFixed(0)}
          </p>
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="bg-muted/50 rounded-lg p-2.5 flex flex-col gap-1"
          >
            <div className="flex items-center gap-1.5">
              <Icon className="w-3 h-3 text-primary" />
              <span className="text-[10px] text-muted-foreground">{label}</span>
            </div>
            <span className="text-sm font-bold text-foreground">{value}</span>
          </div>
        ))}
      </div>

      {/* Transaction ID */}
      {ride.stripePaymentId && (
        <div className="flex items-center gap-2 pt-3 border-t border-border">
          <Wallet className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Txn:</span>
          <TxId id={ride.stripePaymentId} />
        </div>
      )}
    </div>
  );
}

export function RideHistoryTab() {
  const [rides, setRides] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserRides()
      .then(setRides)
      .catch(() => setRides([]))
      .finally(() => setLoading(false));
  }, []);

  const completedRides = rides.filter((r) => r.status === "completed");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Ride History
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {loading
              ? "Loading…"
              : `${completedRides.length} completed ride${completedRides.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        {!loading && completedRides.length > 0 && (
          <div className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full">
            <Leaf className="w-3 h-3" />
            Eco Rider
          </div>
        )}
      </div>

      {loading ? (
        <RideSkeleton />
      ) : completedRides.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 gap-4 text-center"
          data-ocid="empty-rides"
        >
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-4xl animate-float"
            style={{ background: "oklch(0.93 0.04 142 / 0.4)" }}
          >
            🚲
          </div>
          <div>
            <p className="font-display font-bold text-foreground text-lg">
              No rides yet
            </p>
            <p className="text-sm text-muted-foreground mt-1 max-w-xs">
              Complete your first ride to see your history, eco stats, and
              impact here.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {completedRides.map((ride) => (
            <RideCard key={ride.bookingId} ride={ride} />
          ))}
        </div>
      )}
    </div>
  );
}
