import { useAppStore } from "@/store/appStore";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CreditCard,
  LayoutDashboard,
  MapPin,
  Menu,
  Shield,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

type AdminSection =
  | "overview"
  | "stations"
  | "rides"
  | "users"
  | "payments"
  | "analytics"
  | "alerts";

interface NavItem {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "stations", label: "Station Management", icon: MapPin },
  { id: "rides", label: "Live Ride Monitor", icon: Activity },
  { id: "users", label: "User Management", icon: Users },
  { id: "payments", label: "Payment Reports", icon: CreditCard },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "alerts", label: "System Alerts", icon: AlertTriangle },
];

interface AdminPanelProps {
  children: (section: AdminSection) => React.ReactNode;
}

export function AdminPanel({ children }: AdminPanelProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAppStore();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyUp={(e) => e.key === "Escape" && setSidebarOpen(false)}
          role="presentation"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col
          transform transition-transform duration-300 lg:relative lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-foreground leading-tight">
                Admin Console
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-blink" />
                ADMIN
              </span>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden p-1 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* User info */}
        <div className="px-5 py-3 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-primary">
                {user?.fullName?.charAt(0) ?? "A"}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">
                {user?.fullName ?? "Admin"}
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                {user?.email ?? "admin@velocitybikes.in"}
              </p>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setSidebarOpen(false);
                }}
                data-ocid={`admin-nav-${item.id}`}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-smooth
                  ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.id === "alerts" && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-destructive flex-shrink-0" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <p className="text-[10px] text-muted-foreground text-center">
            VeloCity Bikes • Admin v1.0
          </p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-4 px-5 py-4 bg-card border-b border-border flex-shrink-0">
          <button
            type="button"
            className="lg:hidden p-2 rounded-xl hover:bg-muted transition-colors"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5 text-muted-foreground" />
          </button>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground leading-tight">
              {navItems.find((n) => n.id === activeSection)?.label}
            </h1>
            <p className="text-xs text-muted-foreground">
              VeloCity Bikes Admin Console
            </p>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-background p-5 lg:p-6">
          {children(activeSection)}
        </main>
      </div>
    </div>
  );
}
