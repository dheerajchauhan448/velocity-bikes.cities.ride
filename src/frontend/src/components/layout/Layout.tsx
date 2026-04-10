import { LiveTracker } from "@/components/tracker/LiveTracker";
import { useAppStore } from "@/store/appStore";
import type { ReactNode } from "react";
import { Navbar } from "./Navbar";

interface LayoutProps {
  children: ReactNode;
  hideFooter?: boolean;
}

export function Layout({ children, hideFooter = false }: LayoutProps) {
  const isTrackerVisible = useAppStore((s) => s.isTrackerVisible);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main
        className="flex-1 transition-smooth"
        style={isTrackerVisible ? { paddingBottom: "180px" } : undefined}
      >
        {children}
      </main>
      {!hideFooter && (
        <footer className="bg-card border-t border-border">
          <div className="container px-4 md:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary-foreground"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="3" />
                  <line x1="12" y1="2" x2="12" y2="5" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
              </div>
              <span className="font-display text-base font-bold text-foreground">
                VeloCity Bikes
              </span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © {new Date().getFullYear()}. Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                caffeine.ai
              </a>
            </p>
            <p className="text-xs text-muted-foreground">
              Smart Mobility · Chandigarh · Panchkula · Mohali
            </p>
          </div>
        </footer>
      )}

      {/* Live ride tracker — fixed bottom panel, rendered outside footer flow */}
      {isTrackerVisible && <LiveTracker />}
    </div>
  );
}
