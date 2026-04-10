import { getAdminStats, getStations, rebalanceBikes } from "@/api/bikeApi";
import { useCountUp } from "@/hooks/useCountUp";
import type { AdminStats, Station } from "@/types";
import {
  Activity,
  AlertTriangle,
  BarChart2,
  Download,
  MapPin,
  PlusCircle,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

// Fallback demo data
const DEMO_STATS: AdminStats = {
  totalRidesToday: 284,
  totalRevenue: 18430,
  activeRides: 37,
  totalStations: 40,
  healthyStations: 36,
  totalUsers: 1240,
  revenueByCity: [
    ["Chandigarh", 8200],
    ["Panchkula", 4650],
    ["Mohali", 5580],
  ],
  dailyRides: [
    ["Mon", 198],
    ["Tue", 245],
    ["Wed", 312],
    ["Thu", 278],
    ["Fri", 358],
    ["Sat", 421],
    ["Sun", 284],
  ],
};

const CITY_COLORS = ["#16a34a", "#22c55e", "#86efac"];

interface KpiCardProps {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: React.ElementType;
  trend?: string;
  color?: string;
}

function KpiCard({
  label,
  value,
  prefix = "",
  suffix = "",
  icon: Icon,
  trend,
  color = "text-primary",
}: KpiCardProps) {
  const count = useCountUp(value);
  return (
    <div className="bg-card rounded-2xl border border-border p-5 flex flex-col gap-3 animate-fadeUp">
      <div className="flex items-center justify-between">
        <div
          className={`w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center ${color}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-foreground">
          {prefix}
          {count.toLocaleString()}
          {suffix}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </div>
    </div>
  );
}

interface RebalanceModalProps {
  stations: Station[];
  onClose: () => void;
}

function RebalanceModal({ stations, onClose }: RebalanceModalProps) {
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fromId || !toId || fromId === toId) {
      toast.error("Select two different stations");
      return;
    }
    setLoading(true);
    try {
      await rebalanceBikes(fromId, toId, count);
      toast.success("Bikes rebalanced successfully");
      onClose();
    } catch {
      toast.error("Rebalance failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      open
      className="fixed inset-0 z-50 flex items-center justify-center p-4 m-0 bg-transparent w-full h-full max-w-none max-h-none"
    >
      <div
        className="absolute inset-0 bg-foreground/40"
        onClick={onClose}
        onKeyUp={(e) => e.key === "Escape" && onClose()}
        role="presentation"
      />
      <div className="relative bg-card rounded-2xl border border-border p-6 w-full max-w-md animate-scaleIn">
        <h3 className="font-display text-lg font-bold mb-4">Rebalance Bikes</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="text-xs font-medium text-muted-foreground block mb-1"
              htmlFor="from-station"
            >
              From Station
            </label>
            <select
              id="from-station"
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm text-foreground"
            >
              <option value="">Select station…</option>
              {stations.map((s) => (
                <option key={s.stationId} value={s.stationId}>
                  {s.name} ({s.availableBikes} bikes)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              className="text-xs font-medium text-muted-foreground block mb-1"
              htmlFor="to-station"
            >
              To Station
            </label>
            <select
              id="to-station"
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm text-foreground"
            >
              <option value="">Select station…</option>
              {stations.map((s) => (
                <option key={s.stationId} value={s.stationId}>
                  {s.name} ({s.freeDocks} free docks)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              className="text-xs font-medium text-muted-foreground block mb-1"
              htmlFor="bike-count"
            >
              Bikes to Move: {count}
            </label>
            <input
              id="bike-count"
              type="range"
              min={1}
              max={20}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-smooth"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth disabled:opacity-50"
            >
              {loading ? "Moving…" : "Rebalance"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}

export function AdminOverview({ onAddStation }: { onAddStation: () => void }) {
  const [stats, setStats] = useState<AdminStats>(DEMO_STATS);
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRebalance, setShowRebalance] = useState(false);

  useEffect(() => {
    Promise.all([getAdminStats(), getStations()])
      .then(([s, st]) => {
        setStats(s);
        setStations(st);
      })
      .catch(() => {
        /* use demo data */
      })
      .finally(() => setLoading(false));
  }, []);

  const healthPct =
    stats.totalStations > 0
      ? Math.round((stats.healthyStations / stats.totalStations) * 100)
      : 100;

  const cityData = stats.revenueByCity.map(([city, rev]) => ({
    name: city,
    revenue: rev,
  }));

  const ridesData = stats.dailyRides.map(([day, rides]) => ({
    day,
    rides,
  }));

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {(["a", "b", "c", "d"] as const).map((k) => (
            <div key={k} className="h-28 skeleton rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-64 skeleton rounded-2xl" />
          <div className="h-64 skeleton rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Rides Today"
          value={stats.totalRidesToday}
          icon={TrendingUp}
          trend="+12%"
        />
        <KpiCard
          label="Revenue Today"
          value={stats.totalRevenue}
          prefix="₹"
          icon={BarChart2}
          trend="+8%"
        />
        <KpiCard
          label="Active Rides"
          value={stats.activeRides}
          icon={Activity}
        />
        <div className="bg-card rounded-2xl border border-border p-5 animate-fadeUp">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              {healthPct}%
            </span>
          </div>
          <p className="text-2xl font-display font-bold text-foreground">
            {stats.healthyStations}/{stats.totalStations}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 mb-2">
            Station Health
          </p>
          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-700"
              style={{ width: `${healthPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue by city */}
        <div className="bg-card rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold text-foreground text-sm">
                Revenue by City
              </p>
              <p className="text-xs text-muted-foreground">Today's breakdown</p>
            </div>
            <Users className="w-4 h-4 text-muted-foreground" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={cityData}
                cx="50%"
                cy="50%"
                outerRadius={75}
                innerRadius={45}
                dataKey="revenue"
                nameKey="name"
                paddingAngle={3}
              >
                {cityData.map((entry, index) => (
                  <Cell
                    key={`cell-${entry.name}`}
                    fill={CITY_COLORS[index % CITY_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(val) => [
                  `₹${Number(val).toLocaleString()}`,
                  "Revenue",
                ]}
                contentStyle={{
                  background: "var(--color-bg)",
                  border: "1px solid oklch(var(--border))",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Legend
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Daily rides trend */}
        <div className="bg-card rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold text-foreground text-sm">
                Daily Rides (7 Days)
              </p>
              <p className="text-xs text-muted-foreground">Ride volume trend</p>
            </div>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={ridesData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.9 0.01 142)"
              />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: "var(--color-bg)",
                  border: "1px solid oklch(var(--border))",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Line
                type="monotone"
                dataKey="rides"
                stroke="#16a34a"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#16a34a" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue bar chart */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-semibold text-foreground text-sm">
              Revenue by City (Bar)
            </p>
            <p className="text-xs text-muted-foreground">Comparative view</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={cityData} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.01 142)" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(val) => [
                `₹${Number(val).toLocaleString()}`,
                "Revenue",
              ]}
              contentStyle={{
                background: "var(--color-bg)",
                border: "1px solid oklch(var(--border))",
                borderRadius: "12px",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
              {cityData.map((entry, i) => (
                <Cell
                  key={`bar-${entry.name}`}
                  fill={CITY_COLORS[i % CITY_COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onAddStation}
          data-ocid="admin-add-station-btn"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth"
        >
          <PlusCircle className="w-4 h-4" />
          Add Station
        </button>
        <button
          type="button"
          onClick={() => setShowRebalance(true)}
          data-ocid="admin-rebalance-btn"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-smooth"
        >
          <RefreshCw className="w-4 h-4 text-primary" />
          Rebalance Bikes
        </button>
        <button
          type="button"
          onClick={() => toast.info("Export feature coming soon")}
          data-ocid="admin-export-btn"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-smooth"
        >
          <Download className="w-4 h-4 text-muted-foreground" />
          Export Report
        </button>
      </div>

      {showRebalance && (
        <RebalanceModal
          stations={stations}
          onClose={() => setShowRebalance(false)}
        />
      )}
    </div>
  );
}
