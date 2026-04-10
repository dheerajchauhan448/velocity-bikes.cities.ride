import { getAdminStats, getStations } from "@/api/bikeApi";
import type { AdminStats, Station } from "@/types";
import { Download, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

type Range = "7d" | "30d" | "90d";

const RANGE_MULTIPLIERS: Record<Range, number> = {
  "7d": 1,
  "30d": 4.2,
  "90d": 12,
};

// Generate extended mock data based on range
function buildExtendedData(
  base: AdminStats["dailyRides"],
  range: Range,
): Array<{
  day: string;
  chandigarh: number;
  panchkula: number;
  mohali: number;
  total: number;
}> {
  const m = RANGE_MULTIPLIERS[range];
  return base.map(([day, total]) => {
    const t = Math.round(total * m * (0.9 + Math.random() * 0.2));
    const ch = Math.round(t * 0.42);
    const pk = Math.round(t * 0.3);
    const mo = t - ch - pk;
    return {
      day: String(day),
      chandigarh: ch,
      panchkula: pk,
      mohali: mo,
      total: t,
    };
  });
}

function buildRevenueTrend(
  base: AdminStats["dailyRides"],
  range: Range,
): Array<{ day: string; revenue: number }> {
  const m = RANGE_MULTIPLIERS[range];
  return base.map(([day, rides]) => ({
    day: String(day),
    revenue: Math.round(Number(rides) * m * 65 * (0.85 + Math.random() * 0.3)),
  }));
}

function exportCsv(
  data: Array<Record<string, string | number>>,
  filename: string,
) {
  const headers = Object.keys(data[0] ?? {});
  const rows = data.map((row) => headers.map((h) => row[h]).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const TOOLTIP_STYLE = {
  background: "var(--color-bg)",
  border: "1px solid oklch(var(--border))",
  borderRadius: "12px",
  fontSize: "12px",
};

export function AnalyticsCharts() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<Range>("7d");

  useEffect(() => {
    Promise.all([getAdminStats(), getStations()])
      .then(([s, st]) => {
        setStats(s);
        setStations(st);
      })
      .catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        {(["a", "b", "c"] as const).map((k) => (
          <div key={k} className="h-64 skeleton rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
        <TrendingUp className="w-10 h-10 opacity-30" />
        <p>No analytics data available</p>
      </div>
    );
  }

  const ridesData = buildExtendedData(stats.dailyRides, range);
  const revenueData = buildRevenueTrend(stats.dailyRides, range);

  // Top stations by usage (mock: sort by totalDocks - freeDocks)
  const topStations = [...stations]
    .sort((a, b) => b.totalDocks - b.freeDocks - (a.totalDocks - a.freeDocks))
    .slice(0, 8);

  function handleExport() {
    exportCsv(ridesData, `velocitybikes-analytics-${range}.csv`);
    toast.success("CSV exported");
  }

  const RANGES: Range[] = ["7d", "30d", "90d"];
  const RANGE_LABELS: Record<Range, string> = {
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
    "90d": "Last 90 Days",
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              data-ocid={`range-${r}`}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-smooth ${
                range === r
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border hover:bg-muted text-muted-foreground"
              }`}
            >
              {RANGE_LABELS[r]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleExport}
          data-ocid="export-csv-btn"
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-smooth"
        >
          <Download className="w-4 h-4 text-muted-foreground" />
          Export CSV
        </button>
      </div>

      {/* Rides by city bar chart */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <p className="font-semibold text-foreground text-sm mb-1">
          Daily Rides by City
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          Grouped bar chart — {RANGE_LABELS[range]}
        </p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={ridesData} barSize={14} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.01 142)" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend
              formatter={(v) => (
                <span className="text-xs text-muted-foreground capitalize">
                  {v}
                </span>
              )}
            />
            <Bar dataKey="chandigarh" fill="#16a34a" radius={[4, 4, 0, 0]} />
            <Bar dataKey="panchkula" fill="#22c55e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="mohali" fill="#86efac" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Revenue trend */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <p className="font-semibold text-foreground text-sm mb-1">
          Revenue Trend
        </p>
        <p className="text-xs text-muted-foreground mb-4">
          Daily revenue in ₹ — {RANGE_LABELS[range]}
        </p>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.01 142)" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              formatter={(val) => [
                `₹${Number(val).toLocaleString()}`,
                "Revenue",
              ]}
              contentStyle={TOOLTIP_STYLE}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#16a34a"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: "#16a34a" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top stations */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <p className="font-semibold text-foreground text-sm mb-4">
          Top Stations by Usage
        </p>
        <div className="space-y-3">
          {topStations.map((s, i) => {
            const usagePct =
              s.totalDocks > 0
                ? Math.round(
                    ((s.totalDocks - s.freeDocks) / s.totalDocks) * 100,
                  )
                : 0;
            return (
              <div key={s.stationId} className="flex items-center gap-3">
                <span className="w-6 text-center text-xs font-bold text-muted-foreground">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-foreground truncate">
                      {s.name}
                    </p>
                    <span className="text-xs text-muted-foreground ml-2 flex-shrink-0 capitalize">
                      {s.city}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-700"
                      style={{ width: `${usagePct}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs font-semibold text-foreground w-8 text-right">
                  {usagePct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
