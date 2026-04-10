import { useAppStore } from "@/store/appStore";
import type { Station } from "@/types";
import { MapPin, Navigation } from "lucide-react";
import { useRef } from "react";

interface Props {
  station: Station;
  style?: React.CSSProperties;
}

function borderColor(bikes: number): string {
  if (bikes >= 8) return "#16a34a";
  if (bikes >= 2) return "#d97706";
  return "#dc2626";
}

function progressColor(bikes: number): string {
  if (bikes >= 8) return "linear-gradient(90deg, #16a34a, #22c55e)";
  if (bikes >= 2) return "linear-gradient(90deg, #d97706, #f59e0b)";
  return "linear-gradient(90deg, #dc2626, #ef4444)";
}

function statusBadge(status: string) {
  if (status === "active") return null;
  return (
    <span
      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
        status === "maintenance"
          ? "bg-amber-100 text-amber-700"
          : "bg-destructive/10 text-destructive"
      }`}
    >
      {status === "maintenance" ? "Maintenance" : "Offline"}
    </span>
  );
}

function addRipple(btn: HTMLButtonElement, e: React.MouseEvent) {
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = e.clientX - rect.left - size / 2;
  const y = e.clientY - rect.top - size / 2;
  const ripple = document.createElement("span");
  ripple.className = "ripple-circle";
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

export function StationCard({ station, style }: Props) {
  const reserveBtnRef = useRef<HTMLButtonElement>(null);
  const { isAuthenticated, openAuthModal, openBookingModal } = useAppStore();
  const fillPct = Math.min(
    100,
    Math.round(
      (station.availableBikes / Math.max(station.totalDocks, 1)) * 100,
    ),
  );

  function handleReserve(e: React.MouseEvent) {
    if (reserveBtnRef.current) addRipple(reserveBtnRef.current, e);
    if (!isAuthenticated) {
      openAuthModal("login");
    } else {
      openBookingModal({
        stationId: station.stationId,
        stationName: station.name,
      });
    }
  }

  function handleDirections() {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}`;
    window.open(url, "_blank", "noopener noreferrer");
  }

  return (
    <div
      className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col animate-scaleIn transition-smooth hover:-translate-y-1 hover:shadow-xl"
      style={{
        borderTop: `4px solid ${borderColor(station.availableBikes)}`,
        ...style,
      }}
      data-ocid={`station-card-${station.stationId}`}
    >
      {/* Header */}
      <div className="px-5 pt-4 pb-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3
            className="font-display text-lg leading-tight text-foreground min-w-0 truncate"
            title={station.name}
          >
            {station.name}
          </h3>
          <span className="shrink-0 text-xs font-semibold bg-muted text-muted-foreground px-2 py-0.5 rounded-full whitespace-nowrap">
            {station.area}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {station.isOpen24x7 && (
            <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              Open 24/7
            </span>
          )}
          {statusBadge(station.status)}
        </div>
      </div>

      {/* Bike count grid */}
      <div className="grid grid-cols-3 gap-2 px-5 pb-3">
        {[
          { icon: "🚲", label: "Standard", count: station.availableBikes },
          { icon: "⚡", label: "E-Bike", count: station.availableEbikes },
          { icon: "🅿️", label: "Docks", count: station.freeDocks },
        ].map(({ icon, label, count }) => (
          <div
            key={label}
            className="flex flex-col items-center justify-center bg-muted/50 rounded-xl py-2.5 gap-0.5"
          >
            <span className="text-xl leading-none">{icon}</span>
            <span className="text-xl font-bold text-foreground leading-none">
              {count}
            </span>
            <span className="text-[10px] text-muted-foreground font-medium leading-none">
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Availability progress bar */}
      <div className="px-5 pb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-muted-foreground font-medium">
            Availability
          </span>
          <span className="text-xs font-semibold text-foreground">
            {fillPct}%
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${fillPct}%`,
              background: progressColor(station.availableBikes),
            }}
          />
        </div>
      </div>

      {/* Address */}
      <div className="px-5 pb-4 flex items-start gap-1.5 flex-1">
        <MapPin className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground leading-snug line-clamp-2">
          {station.address}
        </p>
      </div>

      {/* Actions */}
      <div className="px-5 pb-5 grid grid-cols-2 gap-2">
        <button
          ref={reserveBtnRef}
          type="button"
          onClick={handleReserve}
          onKeyUp={(e) =>
            e.key === "Enter" && handleReserve(e as unknown as React.MouseEvent)
          }
          data-ocid={`reserve-btn-${station.stationId}`}
          disabled={station.status !== "active"}
          className="ripple-btn py-2.5 text-sm font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-smooth focus-visible:ring-2 focus-visible:ring-ring outline-none"
        >
          Reserve →
        </button>
        <button
          type="button"
          onClick={handleDirections}
          onKeyUp={(e) => e.key === "Enter" && handleDirections()}
          data-ocid={`directions-btn-${station.stationId}`}
          className="py-2.5 text-sm font-semibold rounded-xl bg-muted text-foreground hover:bg-secondary transition-smooth focus-visible:ring-2 focus-visible:ring-ring outline-none flex items-center justify-center gap-1"
        >
          <Navigation className="w-3.5 h-3.5" />
          Directions
        </button>
      </div>
    </div>
  );
}
