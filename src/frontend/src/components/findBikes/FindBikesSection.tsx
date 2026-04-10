import { useStationPolling } from "@/hooks/useStationPolling";
import { useAppStore } from "@/store/appStore";
import type { City, Station } from "@/types";
import { Grid2X2, Map as MapIcon, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LiveMap } from "./LiveMap";
import { StationCardGrid } from "./StationCardGrid";

type FilterChip = "all" | "available" | "ebikes" | "open24" | "empty";

const CITIES: { id: City; label: string }[] = [
  { id: "chandigarh", label: "Chandigarh 🏛️" },
  { id: "panchkula", label: "Panchkula 🌿" },
  { id: "mohali", label: "Mohali 🏗️" },
];

const FILTER_CHIPS: { id: FilterChip; label: string }[] = [
  { id: "all", label: "All" },
  { id: "available", label: "Available" },
  { id: "ebikes", label: "E-Bikes" },
  { id: "open24", label: "24/7 Open" },
  { id: "empty", label: "Empty" },
];

function applyFilters(
  stations: Station[],
  query: string,
  chips: Set<FilterChip>,
): Station[] {
  let result = stations;
  if (query.trim()) {
    const q = query.toLowerCase();
    result = result.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.area.toLowerCase().includes(q),
    );
  }
  if (!chips.has("all")) {
    if (chips.has("available"))
      result = result.filter((s) => s.availableBikes > 0);
    if (chips.has("ebikes"))
      result = result.filter((s) => s.availableEbikes > 0);
    if (chips.has("open24")) result = result.filter((s) => s.isOpen24x7);
    if (chips.has("empty"))
      result = result.filter((s) => s.availableBikes === 0);
  }
  return result;
}

export function FindBikesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const activeCity = useAppStore((s) => s.activeCity);
  const setActiveCity = useAppStore((s) => s.setActiveCity);
  const [view, setView] = useState<"map" | "grid">("map");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChips, setActiveChips] = useState<Set<FilterChip>>(
    new Set(["all"]),
  );

  const { stations, secondsAgo, isLoading } = useStationPolling(activeCity);

  const filteredStations = useMemo(
    () => applyFilters(stations, searchQuery, activeChips),
    [stations, searchQuery, activeChips],
  );

  const summaryStats = useMemo(() => {
    const bikes = filteredStations.reduce(
      (sum, s) => sum + s.availableBikes,
      0,
    );
    const ebikes = filteredStations.reduce(
      (sum, s) => sum + s.availableEbikes,
      0,
    );
    const docks = filteredStations.reduce((sum, s) => sum + s.freeDocks, 0);
    return { bikes, ebikes, docks, count: filteredStations.length };
  }, [filteredStations]);

  function toggleChip(chip: FilterChip) {
    setActiveChips((prev) => {
      const next = new Set(prev);
      if (chip === "all") return new Set(["all"]);
      next.delete("all");
      if (next.has(chip)) {
        next.delete(chip);
        if (next.size === 0) return new Set(["all"]);
      } else {
        next.add(chip);
      }
      return next;
    });
  }

  // Scroll reveal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.querySelectorAll(".reveal").forEach((node, i) => {
            setTimeout(() => node.classList.add("visible"), i * 80);
          });
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="find-bikes"
      ref={sectionRef}
      className="py-16 md:py-24 bg-background"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="reveal text-center mb-10">
          <span className="inline-block text-xs font-semibold tracking-widest text-primary uppercase bg-primary/10 px-3 py-1 rounded-full mb-4">
            Live Availability
          </span>
          <h2 className="font-display text-4xl md:text-5xl text-foreground mb-3">
            Find a Bike Near You
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Real-time bike availability across 40 stations in the Tri-City
            region.
          </p>
        </div>

        {/* City switcher + View toggle row */}
        <div className="reveal flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          {/* City switcher */}
          <div
            className="flex items-center bg-card rounded-xl border border-border p-1 gap-1 shadow-sm"
            role="tablist"
            aria-label="City switcher"
          >
            {CITIES.map((city) => (
              <button
                type="button"
                key={city.id}
                role="tab"
                aria-selected={activeCity === city.id}
                data-ocid={`city-tab-${city.id}`}
                onClick={() => setActiveCity(city.id)}
                onKeyUp={(e) => e.key === "Enter" && setActiveCity(city.id)}
                className={`relative px-4 py-2 rounded-lg text-sm font-semibold transition-smooth whitespace-nowrap focus-visible:ring-2 focus-visible:ring-ring outline-none ${
                  activeCity === city.id
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {activeCity === city.id && (
                  <span className="absolute inset-0 bg-primary rounded-lg animate-scaleIn" />
                )}
                <span className="relative z-10">{city.label}</span>
              </button>
            ))}
          </div>

          {/* View toggle */}
          <fieldset className="flex items-center bg-card rounded-xl border border-border p-1 shadow-sm">
            <legend className="sr-only">View toggle</legend>
            <button
              type="button"
              onClick={() => setView("map")}
              onKeyUp={(e) => e.key === "Enter" && setView("map")}
              data-ocid="view-toggle-map"
              aria-pressed={view === "map"}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-smooth focus-visible:ring-2 focus-visible:ring-ring outline-none ${
                view === "map"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <MapIcon className="w-4 h-4" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={() => setView("grid")}
              onKeyUp={(e) => e.key === "Enter" && setView("grid")}
              data-ocid="view-toggle-grid"
              aria-pressed={view === "grid"}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-smooth focus-visible:ring-2 focus-visible:ring-ring outline-none ${
                view === "grid"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Grid2X2 className="w-4 h-4" />
              <span>Cards</span>
            </button>
          </fieldset>
        </div>

        {/* Search bar */}
        <div className="reveal relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search stations by name or area..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-ocid="station-search"
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth text-sm"
          />
        </div>

        {/* Filter chips */}
        <fieldset className="reveal flex flex-wrap gap-2 mb-4">
          <legend className="sr-only">Station filters</legend>
          {FILTER_CHIPS.map((chip) => (
            <button
              type="button"
              key={chip.id}
              onClick={() => toggleChip(chip.id)}
              onKeyUp={(e) => e.key === "Enter" && toggleChip(chip.id)}
              data-ocid={`filter-chip-${chip.id}`}
              aria-pressed={activeChips.has(chip.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-smooth focus-visible:ring-2 focus-visible:ring-ring outline-none ${
                activeChips.has(chip.id)
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </fieldset>

        {/* Summary bar + Live data badge */}
        <div className="reveal flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
          <p className="text-sm text-muted-foreground font-medium">
            <span className="text-foreground font-semibold">
              {summaryStats.bikes}
            </span>{" "}
            bikes ·{" "}
            <span className="text-foreground font-semibold">
              {summaryStats.ebikes}
            </span>{" "}
            e-bikes ·{" "}
            <span className="text-foreground font-semibold">
              {summaryStats.docks}
            </span>{" "}
            docks ·{" "}
            <span className="text-foreground font-semibold">
              {summaryStats.count}
            </span>{" "}
            stations
          </p>

          <div
            className="flex items-center gap-2 text-xs font-medium"
            data-ocid="live-data-badge"
          >
            {isLoading ? (
              <span className="text-muted-foreground">Updating...</span>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-primary animate-blink" />
                <span className="text-primary font-semibold">Live Data</span>
                <span className="text-muted-foreground">
                  · {secondsAgo}s ago
                </span>
              </>
            )}
          </div>
        </div>

        {/* Map or Grid */}
        <div className="reveal">
          {view === "map" ? (
            <LiveMap
              stations={filteredStations}
              city={activeCity}
              isLoading={isLoading}
            />
          ) : (
            <StationCardGrid
              stations={filteredStations}
              isLoading={isLoading}
            />
          )}
        </div>
      </div>
    </section>
  );
}
