import { cancelBooking, getUserBookings } from "@/api/bikeApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCountUp } from "@/hooks/useCountUp";
import { useAppStore } from "@/store/appStore";
import type { Booking } from "@/types";
import { AlertCircle, Bike, Calendar, Leaf, Ruler, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const WEEKLY_DATA = [
  { day: "Mon", rides: 3 },
  { day: "Tue", rides: 5 },
  { day: "Wed", rides: 2 },
  { day: "Thu", rides: 7 },
  { day: "Fri", rides: 4 },
  { day: "Sat", rides: 8 },
  { day: "Sun", rides: 6 },
];

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-sm">
      <p className="text-muted-foreground">{label}</p>
      <p className="font-bold text-primary">{payload[0].value} rides</p>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  prefix,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  delay?: number;
}) {
  const count = useCountUp(value);
  return (
    <div
      className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-smooth group"
      style={{ animationDelay: delay ? `${delay}ms` : undefined }}
    >
      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
        <Icon className="w-4.5 h-4.5 text-primary" />
      </div>
      <p className="text-2xl font-display font-bold text-foreground">
        {prefix}
        {count.toLocaleString()}
        {suffix}
      </p>
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

function getGreenLabel(score: number): string {
  if (score >= 75) return "Eco Champion 🏆";
  if (score >= 40) return "Green Rider 🌿";
  return "Getting Started 🌱";
}

export function OverviewTab() {
  const user = useAppStore((s) => s.user);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    getUserBookings()
      .then(setBookings)
      .catch(() => setBookings([]))
      .finally(() => setLoadingBookings(false));
  }, []);

  const activeBookings = bookings.filter((b) => b.status === "active");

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

  const score = user?.greenScore ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          Welcome back,{" "}
          <span className="text-gradient">
            {user?.fullName?.split(" ")[0] ?? "Rider"}
          </span>
          !
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Here's your cycling summary
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Bike}
          label="Total Rides"
          value={user?.totalRides ?? 0}
          delay={0}
        />
        <StatCard
          icon={Ruler}
          label="Distance (km)"
          value={Math.round(user?.totalDistance ?? 0)}
          delay={80}
        />
        <StatCard
          icon={Wallet}
          label="Total Paid"
          prefix="₹"
          value={user?.totalPaid ?? 0}
          delay={160}
        />
        <StatCard
          icon={Calendar}
          label="Active Bookings"
          value={loadingBookings ? 0 : activeBookings.length}
          delay={240}
        />
      </div>

      {/* Chart + Green Score row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Weekly chart */}
        <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold text-foreground mb-4">
            Weekly Rides
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={WEEKLY_DATA}
              margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.9 0.015 142)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: "oklch(0.48 0.03 142)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "oklch(0.48 0.03 142)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "oklch(0.93 0.01 142 / 0.6)" }}
              />
              <Bar
                dataKey="rides"
                fill="#16a34a"
                radius={[6, 6, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Green Score */}
        <div
          className="lg:col-span-2 rounded-2xl p-5 text-primary-foreground flex flex-col justify-between"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.42 0.16 142) 0%, oklch(0.55 0.18 142) 50%, oklch(0.48 0.17 142) 100%)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Leaf className="w-5 h-5" />
            <span className="font-semibold text-sm opacity-90">
              Green Score
            </span>
          </div>
          <div>
            <p className="font-display text-5xl font-bold leading-none mb-1">
              {score}
            </p>
            <p className="text-sm opacity-80 mb-4">{getGreenLabel(score)}</p>
          </div>
          <div>
            <div className="h-2 bg-primary-foreground/20 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-primary-foreground rounded-full transition-all duration-1000"
                style={{ width: `${score}%` }}
              />
            </div>
            <div className="flex gap-4 text-xs opacity-80">
              <span>CO₂ Saved: {(user?.co2Saved ?? 0).toFixed(2)} kg</span>
              <span>Calories: {user?.caloriesBurned ?? 0} kcal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Bookings */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-foreground mb-4">
          Active Bookings
        </h2>
        {loadingBookings ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : activeBookings.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-10 gap-3 text-center"
            data-ocid="empty-active-bookings"
          >
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <Calendar className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm">
              No active bookings. Book a ride to get started!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeBookings.map((booking) => (
              <div
                key={booking.bookingId}
                data-ocid="active-booking-row"
                className="flex items-center justify-between p-4 bg-muted/40 rounded-xl border border-border"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bike className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {booking.stationId}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {booking.bikeType} · ₹{booking.estimatedFare}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary border-primary/20 text-xs"
                  >
                    Active
                  </Badge>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-7 text-xs"
                    data-ocid="cancel-booking-btn"
                    onClick={() => handleCancel(booking.bookingId)}
                    disabled={cancelling === booking.bookingId}
                  >
                    {cancelling === booking.bookingId ? "..." : "Cancel"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Eco tips */}
      <div className="bg-muted/40 border border-border rounded-2xl p-5 flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
          <AlertCircle className="w-4 h-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground mb-0.5">
            Eco Tip
          </p>
          <p className="text-xs text-muted-foreground">
            Cycling 5 km instead of driving saves approximately 1 kg of CO₂.
            Keep riding to boost your Green Score!
          </p>
        </div>
      </div>
    </div>
  );
}
