import type { Station } from "@/types";
import { StationCard } from "./StationCard";

interface Props {
  stations: Station[];
  isLoading: boolean;
}

function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="h-1 w-full skeleton" />
      <div className="p-5 flex flex-col gap-3">
        <div className="skeleton h-5 w-3/4 rounded-lg" />
        <div className="skeleton h-4 w-1/3 rounded-lg" />
        <div className="grid grid-cols-3 gap-2">
          <div className="skeleton h-16 rounded-xl" />
          <div className="skeleton h-16 rounded-xl" />
          <div className="skeleton h-16 rounded-xl" />
        </div>
        <div className="skeleton h-2 w-full rounded-full" />
        <div className="skeleton h-3 w-2/3 rounded-lg" />
        <div className="grid grid-cols-2 gap-2 mt-1">
          <div className="skeleton h-10 rounded-xl" />
          <div className="skeleton h-10 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function StationCardGrid({ stations, isLoading }: Props) {
  if (isLoading) {
    return (
      <ul
        className="station-cards-grid"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}
        aria-busy="true"
        aria-label="Loading stations"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <li key={`skel-${i + 1}`}>
            <SkeletonCard />
          </li>
        ))}
      </ul>
    );
  }

  if (stations.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 gap-5"
        data-ocid="stations-empty-state"
      >
        {/* Green bike SVG icon */}
        <svg
          width="80"
          height="80"
          viewBox="0 0 80 80"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="40" cy="40" r="40" fill="oklch(0.93 0.04 142)" />
          <circle
            cx="22"
            cy="50"
            r="10"
            stroke="#16a34a"
            strokeWidth="3"
            fill="none"
          />
          <circle
            cx="58"
            cy="50"
            r="10"
            stroke="#16a34a"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M22 50 L36 28 L48 50"
            stroke="#16a34a"
            strokeWidth="3"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M36 28 L58 50"
            stroke="#16a34a"
            strokeWidth="3"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="36" cy="28" r="3" fill="#16a34a" />
          <path
            d="M36 28 L44 28"
            stroke="#16a34a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <div className="text-center">
          <p className="font-display text-xl text-foreground mb-1">
            No stations match your filters
          </p>
          <p className="text-sm text-muted-foreground max-w-xs">
            Try adjusting your search or filter chips to see available stations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ul
      className="station-cards-grid"
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}
      aria-label={`${stations.length} stations`}
    >
      {stations.map((station, index) => (
        <li
          key={station.stationId}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <StationCard
            station={station}
            style={{ animationDelay: `${index * 50}ms` }}
          />
        </li>
      ))}
    </ul>
  );
}
