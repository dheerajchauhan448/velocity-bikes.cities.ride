import { useAppStore } from "@/store/appStore";
import type { City, Station } from "@/types";
import { useState } from "react";

interface Props {
  stations: Station[];
  city: City;
  isLoading: boolean;
}

// City bounding boxes [minLat, maxLat, minLng, maxLng]
const CITY_BOUNDS: Record<City, [number, number, number, number]> = {
  chandigarh: [30.706, 30.76, 76.777, 76.822],
  panchkula: [30.693, 30.844, 76.845, 76.95],
  mohali: [30.679, 30.754, 76.648, 76.77],
};

// SVG canvas dimensions
const SVG_W = 800;
const SVG_H = 480;
const PAD = 40;

function latLngToSvg(
  lat: number,
  lng: number,
  bounds: [number, number, number, number],
): [number, number] {
  const [minLat, maxLat, minLng, maxLng] = bounds;
  const x = PAD + ((lng - minLng) / (maxLng - minLng)) * (SVG_W - PAD * 2);
  // Invert y: higher lat → lower y
  const y = PAD + ((maxLat - lat) / (maxLat - minLat)) * (SVG_H - PAD * 2);
  return [x, y];
}

function availabilityColor(bikes: number): string {
  if (bikes >= 8) return "#16a34a";
  if (bikes >= 2) return "#d97706";
  return "#dc2626";
}

function availabilityRingColor(bikes: number): string {
  if (bikes >= 8) return "rgba(22,163,74,0.4)";
  if (bikes >= 2) return "rgba(217,119,6,0.4)";
  return "rgba(220,38,38,0.4)";
}

// Road path data per city (simplified SVG paths drawn within the bounding box)
const CITY_ROADS: Record<City, string> = {
  chandigarh: `
    M 60 240 L 740 240
    M 400 60 L 400 420
    M 60 150 L 740 150
    M 60 330 L 740 330
    M 200 60 L 200 420
    M 600 60 L 600 420
    M 100 90 L 700 390
    M 700 90 L 100 390
  `,
  panchkula: `
    M 60 240 L 740 240
    M 300 60 L 300 420
    M 500 60 L 500 420
    M 60 150 L 740 150
    M 60 330 L 740 330
    M 60 80 L 400 400
    M 740 80 L 400 400
  `,
  mohali: `
    M 60 240 L 740 240
    M 400 60 L 400 420
    M 150 60 L 150 420
    M 650 60 L 650 420
    M 60 160 L 740 160
    M 60 320 L 740 320
    M 60 420 L 740 60
  `,
};

interface TooltipData {
  station: Station;
  x: number;
  y: number;
}

export function LiveMap({ stations, city, isLoading }: Props) {
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const { isAuthenticated, openAuthModal, openBookingModal } = useAppStore();
  const bounds = CITY_BOUNDS[city];

  function handleReserve(station: Station) {
    if (!isAuthenticated) {
      openAuthModal("login");
    } else {
      openBookingModal({
        stationId: station.stationId,
        stationName: station.name,
      });
    }
  }

  return (
    <div className="relative rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-card/70 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-sm text-muted-foreground">Fetching live data…</p>
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full h-auto block"
        style={{ minHeight: 280, background: "oklch(0.97 0.015 142)" }}
        role="img"
        aria-labelledby="map-title"
      >
        <title id="map-title">{`${city} bike station map`}</title>
        {/* Background grid */}
        <defs>
          <pattern
            id="map-grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="oklch(0.9 0.015 142)"
              strokeWidth="0.5"
            />
          </pattern>
          <filter id="pin-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>
        <rect width={SVG_W} height={SVG_H} fill="url(#map-grid)" />

        {/* City label */}
        <text
          x={SVG_W / 2}
          y={SVG_H - 12}
          textAnchor="middle"
          fill="oklch(0.6 0.03 142)"
          fontSize="13"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
          letterSpacing="2"
        >
          {city.toUpperCase()}
        </text>

        {/* Roads */}
        <g opacity="0.35">
          {CITY_ROADS[city]
            .trim()
            .split("\n")
            .filter(Boolean)
            .map((d) => (
              <path
                key={d.trim().slice(0, 20)}
                d={d.trim()}
                fill="none"
                stroke="oklch(0.7 0.02 142)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
        </g>

        {/* Animated bike dot */}
        <text
          x="0"
          y={SVG_H / 2 - 8}
          fontSize="20"
          className="animate-bikeDot"
          style={{ willChange: "transform" }}
        >
          🚲
        </text>

        {/* Station pins */}
        {stations.map((station) => {
          const [cx, cy] = latLngToSvg(station.lat, station.lng, bounds);
          const color = availabilityColor(station.availableBikes);
          const ringColor = availabilityRingColor(station.availableBikes);

          return (
            <g
              key={station.stationId}
              aria-label={`${station.name}: ${station.availableBikes} bikes available`}
              tabIndex={0}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setTooltip({ station, x: cx, y: cy })}
              onMouseLeave={() => setTooltip(null)}
              onFocus={() => setTooltip({ station, x: cx, y: cy })}
              onBlur={() => setTooltip(null)}
              onClick={() => handleReserve(station)}
              onKeyUp={(e) => e.key === "Enter" && handleReserve(station)}
              filter="url(#pin-shadow)"
            >
              {/* Pulse ring 1 */}
              <circle
                cx={cx}
                cy={cy}
                r={18}
                fill={ringColor}
                style={{
                  animation: "pulseRingExpand 2s ease-out infinite",
                  transformOrigin: `${cx}px ${cy}px`,
                }}
              />
              {/* Pulse ring 2 — offset */}
              <circle
                cx={cx}
                cy={cy}
                r={18}
                fill={ringColor}
                style={{
                  animation: "pulseRingExpand 2s ease-out 0.7s infinite",
                  transformOrigin: `${cx}px ${cy}px`,
                }}
              />
              {/* Main pin circle */}
              <circle cx={cx} cy={cy} r={14} fill={color} />
              {/* Count text */}
              <text
                x={cx}
                y={cy + 5}
                textAnchor="middle"
                fill="white"
                fontSize="12"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, sans-serif"
                style={{ pointerEvents: "none" }}
              >
                {station.availableBikes}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip overlay */}
      {tooltip && (
        <MapTooltip
          data={tooltip}
          svgW={SVG_W}
          svgH={SVG_H}
          onReserve={handleReserve}
          onClose={() => setTooltip(null)}
        />
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-3 border-t border-border bg-card/80 text-xs font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#16a34a] inline-block" />
          8+ bikes
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#d97706] inline-block" />
          2–7 bikes
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#dc2626] inline-block" />
          Empty
        </span>
        <span className="ml-auto text-muted-foreground/70">
          Click a pin to reserve
        </span>
      </div>
    </div>
  );
}

interface MapTooltipProps {
  data: TooltipData;
  svgW: number;
  svgH: number;
  onReserve: (s: Station) => void;
  onClose: () => void;
}

function MapTooltip({ data, onReserve, onClose }: MapTooltipProps) {
  const { station } = data;
  const isOpen = station.status === "active";

  return (
    <div
      className="absolute z-10 top-4 right-4 w-60 animate-scaleIn"
      onMouseLeave={onClose}
    >
      <div className="bg-card border border-border rounded-xl shadow-xl overflow-hidden">
        {/* Color bar */}
        <div
          className="h-1 w-full"
          style={{ background: availabilityColor(station.availableBikes) }}
        />
        <div className="p-4">
          <p className="font-display text-base text-foreground leading-tight mb-0.5">
            {station.name}
          </p>
          <p className="text-xs text-muted-foreground mb-3">{station.area}</p>

          <div className="grid grid-cols-3 gap-2 mb-3 text-center">
            <div className="bg-muted/50 rounded-lg py-2">
              <p className="text-lg font-bold text-foreground">
                {station.availableBikes}
              </p>
              <p className="text-[10px] text-muted-foreground">🚲 Std</p>
            </div>
            <div className="bg-muted/50 rounded-lg py-2">
              <p className="text-lg font-bold text-foreground">
                {station.availableEbikes}
              </p>
              <p className="text-[10px] text-muted-foreground">⚡ E-Bike</p>
            </div>
            <div className="bg-muted/50 rounded-lg py-2">
              <p className="text-lg font-bold text-foreground">
                {station.freeDocks}
              </p>
              <p className="text-[10px] text-muted-foreground">🅿️ Docks</p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                isOpen
                  ? "bg-primary/10 text-primary"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {isOpen ? "Open" : station.status}
            </span>
            {station.isOpen24x7 && (
              <span className="text-xs text-muted-foreground">24/7</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onReserve(station)}
            onKeyUp={(e) => e.key === "Enter" && onReserve(station)}
            data-ocid="map-reserve-btn"
            className="w-full py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:opacity-90 transition-smooth focus-visible:ring-2 focus-visible:ring-ring outline-none ripple-btn"
          >
            Reserve →
          </button>
        </div>
      </div>
    </div>
  );
}
