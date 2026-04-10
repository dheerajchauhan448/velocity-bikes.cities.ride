import { AdminOverview } from "@/components/admin/AdminOverview";
import { AdminPanel } from "@/components/admin/AdminPanel";
import { AnalyticsCharts } from "@/components/admin/AnalyticsCharts";
import { LiveRideMonitor } from "@/components/admin/LiveRideMonitor";
import { StationManager } from "@/components/admin/StationManager";
import { UserManagement } from "@/components/admin/UserManagement";
import { useAppStore } from "@/store/appStore";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, ShieldOff } from "lucide-react";
import { useState } from "react";

function SystemAlerts() {
  const alerts = [
    {
      id: "1",
      severity: "warning",
      message: "Station Sector 22 has only 1 bike remaining",
      time: "5 min ago",
    },
    {
      id: "2",
      severity: "error",
      message: "Station ISBT is offline — maintenance scheduled",
      time: "12 min ago",
    },
    {
      id: "3",
      severity: "info",
      message: "Bike rebalancing completed for Panchkula sector",
      time: "38 min ago",
    },
    {
      id: "4",
      severity: "warning",
      message: "Manimajra station approaching capacity (95%)",
      time: "1 hr ago",
    },
    {
      id: "5",
      severity: "error",
      message: "Payment failure spike detected: 3 failures in 10 min",
      time: "2 hr ago",
    },
  ];

  const colors: Record<string, string> = {
    warning: "border-l-amber-400 bg-amber-50",
    error: "border-l-destructive bg-destructive/5",
    info: "border-l-primary bg-primary/5",
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <span className="flex items-center gap-1.5 bg-destructive/10 text-destructive text-xs font-semibold px-3 py-1.5 rounded-xl">
          <span className="w-2 h-2 rounded-full bg-destructive animate-blink" />
          2 Critical Alerts
        </span>
      </div>
      {alerts.map((a) => (
        <div
          key={a.id}
          className={`flex items-start gap-3 p-4 rounded-xl border-l-2 ${colors[a.severity]}`}
        >
          <AlertTriangle
            className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
              a.severity === "error"
                ? "text-destructive"
                : a.severity === "warning"
                  ? "text-amber-600"
                  : "text-primary"
            }`}
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-foreground">{a.message}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{a.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function PaymentReports() {
  const rows = [
    {
      id: "pay_001",
      user: "Arjun Sharma",
      amount: 120,
      method: "UPI",
      status: "captured",
      time: "10:34 AM",
    },
    {
      id: "pay_002",
      user: "Priya Verma",
      amount: 85,
      method: "Card",
      status: "captured",
      time: "10:20 AM",
    },
    {
      id: "pay_003",
      user: "Ravi Kumar",
      amount: 200,
      method: "Wallet",
      status: "captured",
      time: "09:58 AM",
    },
    {
      id: "pay_004",
      user: "Simran Kaur",
      amount: 60,
      method: "UPI",
      status: "failed",
      time: "09:45 AM",
    },
    {
      id: "pay_005",
      user: "Aakash Patel",
      amount: 150,
      method: "NetBanking",
      status: "refunded",
      time: "09:12 AM",
    },
    {
      id: "pay_006",
      user: "Neha Singh",
      amount: 90,
      method: "UPI",
      status: "captured",
      time: "08:55 AM",
    },
  ];

  const statusStyle: Record<string, string> = {
    captured: "bg-primary/10 text-primary",
    failed: "bg-destructive/10 text-destructive",
    refunded: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Today's payment transactions
        </p>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted-foreground">Total collected:</span>
          <span className="font-bold text-foreground">₹18,430</span>
        </div>
      </div>
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                  Payment ID
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                  User
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">
                  Amount
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                  Method
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                  Time
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {r.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {r.user}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    ₹{r.amount}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {r.method}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${statusStyle[r.status]}`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {r.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminPage() {
  const { isAdmin } = useAppStore();
  const [addStationOpen, setAddStationOpen] = useState(false);

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center max-w-sm animate-scaleIn">
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <ShieldOff className="w-8 h-8 text-destructive" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            Access Denied
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            You don't have permission to access the admin panel. Please contact
            your administrator.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth"
          >
            ← Go Back Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AdminPanel>
      {(section) => {
        switch (section) {
          case "overview":
            return (
              <AdminOverview onAddStation={() => setAddStationOpen(true)} />
            );
          case "stations":
            return <StationManager initialAddOpen={addStationOpen} />;
          case "rides":
            return <LiveRideMonitor />;
          case "users":
            return <UserManagement />;
          case "payments":
            return <PaymentReports />;
          case "analytics":
            return <AnalyticsCharts />;
          case "alerts":
            return <SystemAlerts />;
          default:
            return null;
        }
      }}
    </AdminPanel>
  );
}
