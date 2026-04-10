import { endRide } from "@/api/bikeApi";
import { Button } from "@/components/ui/button";
import { useRideTracker } from "@/hooks/useRideTracker";
import { useAppStore } from "@/store/appStore";
import { useCallback, useState } from "react";
import { toast } from "sonner";

type TrackerPhase = "riding" | "confirmEnd" | "summary";

const BIKE_LABELS: Record<string, string> = {
  standard: "Standard",
  ebike: "E-Bike",
  sport: "Sport",
};

interface CancelConfirmDialogProps {
  fare: number;
  onConfirm: () => void;
  onClose: () => void;
}

function CancelConfirmDialog({
  fare,
  onConfirm,
  onClose,
}: CancelConfirmDialogProps) {
  const cancellationFee = 10;
  return (
    <dialog
      open
      className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/40 backdrop-blur-sm m-0 p-0 border-0 w-full h-full max-w-full max-h-full"
      aria-label="Cancel ride confirmation"
    >
      <div
        className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl animate-scaleIn"
        role="document"
      >
        <h3 className="font-display text-lg text-foreground mb-1">
          Cancel Ride?
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Since you've already started riding, a cancellation fee applies.
        </p>
        <div className="bg-muted/40 rounded-xl p-3 mb-5 space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Ride fare (so far)</span>
            <span className="font-semibold text-foreground">₹{fare}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Cancellation fee</span>
            <span className="font-semibold text-destructive">
              ₹{cancellationFee}
            </span>
          </div>
          <div className="flex justify-between text-sm border-t border-border pt-1 mt-1">
            <span className="font-semibold text-foreground">Total charged</span>
            <span className="font-display text-foreground font-bold">
              ₹{fare + cancellationFee}
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
            data-ocid="cancel-dialog-keep"
          >
            Keep Riding
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={onConfirm}
            data-ocid="cancel-dialog-confirm"
          >
            Cancel Ride
          </Button>
        </div>
      </div>
    </dialog>
  );
}

export function LiveTracker() {
  const {
    activeRide,
    activeBooking,
    isTrackerVisible,
    hideTracker,
    setActiveRide,
  } = useAppStore();
  const tracker = useRideTracker();
  const [phase, setPhase] = useState<TrackerPhase>("riding");
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isEnding, setIsEnding] = useState(false);

  const stationName = activeBooking?.stationId ?? "Station";
  const bikeLabel =
    BIKE_LABELS[activeBooking?.bikeType ?? "standard"] ?? "Bike";
  // Journey progress 0–1 capped to 60 min
  const journeyProgress = Math.min(tracker.elapsedSeconds / 3600, 1);

  const handleEndRide = useCallback(async () => {
    if (!activeRide?.rideId) return;
    setIsEnding(true);
    try {
      await endRide(activeRide.rideId);
      toast.success("Ride completed! 🎉", {
        description: `${tracker.formattedTime} · ${tracker.distance.toFixed(2)} km · ₹${tracker.fare} · ${Math.round(tracker.calories)} kcal · ${tracker.co2.toFixed(2)} kg CO₂ saved`,
        duration: 7000,
      });
      setActiveRide(null, null);
      hideTracker();
      setPhase("riding");
    } catch {
      toast.error("Failed to end ride. Please try again.");
    } finally {
      setIsEnding(false);
    }
  }, [activeRide, tracker, hideTracker, setActiveRide]);

  const handleCancelConfirm = useCallback(() => {
    setShowCancelDialog(false);
    // Treat cancel as end ride (fare already charged)
    handleEndRide();
  }, [handleEndRide]);

  if (!isTrackerVisible || !activeRide) return null;

  return (
    <>
      {/* Blur backdrop above the panel */}
      <div
        className="fixed bottom-0 left-0 right-0 h-1 z-40 pointer-events-none"
        style={{ boxShadow: "0 -12px 40px -4px oklch(0.54 0.15 142 / 0.15)" }}
        aria-hidden="true"
      />

      {/* Main panel */}
      <section
        className="fixed bottom-0 left-0 right-0 z-50 animate-slideUp"
        aria-label="Live ride tracker"
        data-ocid="live-tracker-panel"
      >
        {/* Green gradient top border */}
        <div
          className="h-1 w-full rounded-t-2xl"
          style={{ background: "var(--gradient-primary)" }}
          aria-hidden="true"
        />

        <div className="bg-card border-t border-border shadow-2xl rounded-t-2xl px-4 pb-4 pt-3">
          {/* PAUSED banner */}
          {tracker.isPaused && (
            <div
              className="absolute top-0 left-0 right-0 flex items-center justify-center py-1 rounded-t-2xl text-xs font-bold tracking-widest uppercase"
              style={{ background: "oklch(0.75 0.16 80)" }}
              aria-live="polite"
            >
              ⏸ PAUSED
            </div>
          )}

          {/* Header row */}
          <div className="flex items-center justify-between mb-3 mt-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xl" aria-hidden="true">
                🚲
              </span>
              <span className="font-display text-sm font-bold text-foreground">
                Active Ride
              </span>
              <span className="text-xs text-muted-foreground truncate hidden sm:inline">
                · {bikeLabel} · {stationName}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full bg-primary animate-blink"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-primary">Live</span>
            </div>
          </div>

          {/* Timer */}
          <div
            className="text-center mb-3"
            aria-live="polite"
            aria-atomic="true"
          >
            <span
              className="font-display text-4xl sm:text-5xl font-bold text-gradient tracking-tight tabular-nums"
              data-ocid="tracker-timer"
            >
              {tracker.formattedTime}
            </span>
          </div>

          {phase === "riding" && (
            <>
              {/* Stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                <StatCard
                  icon="📏"
                  label="Distance"
                  value={`${tracker.distance.toFixed(2)} km`}
                  dataOcid="tracker-distance"
                />
                <StatCard
                  icon="⚡"
                  label="Speed"
                  value={`${tracker.speed.toFixed(1)} km/h`}
                  progress={(tracker.speed - 5) / 25}
                  showBar
                  dataOcid="tracker-speed"
                />
                <StatCard
                  icon="💰"
                  label="Fare"
                  value={`₹${tracker.fare}`}
                  dataOcid="tracker-fare"
                />
                <StatCard
                  icon="🔥"
                  label="Calories"
                  value={`${Math.round(tracker.calories)} kcal`}
                  dataOcid="tracker-calories"
                />
              </div>

              {/* Journey path bar */}
              <div className="mb-3 px-1">
                <div
                  className="relative h-6 bg-muted rounded-full flex items-center overflow-hidden"
                  aria-label={`Journey progress: ${Math.round(journeyProgress * 100)}%`}
                >
                  {/* Track fill */}
                  <div
                    className="absolute left-0 top-0 bottom-0 rounded-full transition-all duration-1000"
                    style={{
                      width: `${journeyProgress * 100}%`,
                      background: "var(--gradient-primary)",
                      opacity: 0.25,
                    }}
                    aria-hidden="true"
                  />
                  {/* Start icon */}
                  <span
                    className="absolute left-1 text-sm z-10"
                    aria-hidden="true"
                  >
                    🏠
                  </span>
                  {/* Bike dot */}
                  <span
                    className="absolute text-base z-10 transition-all duration-1000"
                    style={{
                      left: `calc(${Math.max(8, Math.min(journeyProgress * 100, 88))}% - 8px)`,
                    }}
                    aria-hidden="true"
                  >
                    🚲
                  </span>
                  {/* End icon */}
                  <span
                    className="absolute right-1 text-sm z-10"
                    aria-hidden="true"
                  >
                    📍
                  </span>
                </div>
                {/* CO2 saved */}
                <p className="text-center text-xs text-muted-foreground mt-1">
                  <span aria-hidden="true">🌱</span> CO₂ Saved:{" "}
                  <span className="font-semibold text-primary">
                    {tracker.co2.toFixed(3)} kg
                  </span>
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs font-semibold transition-smooth"
                  style={
                    tracker.isPaused
                      ? {
                          borderColor: "oklch(0.75 0.16 80)",
                          color: "oklch(0.55 0.16 80)",
                        }
                      : {}
                  }
                  onClick={tracker.isPaused ? tracker.resume : tracker.pause}
                  data-ocid="tracker-pause-resume"
                >
                  {tracker.isPaused ? "▶ Resume" : "⏸ Pause"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs font-semibold text-destructive border-destructive/40 hover:bg-destructive/10 transition-smooth"
                  onClick={() => setShowCancelDialog(true)}
                  data-ocid="tracker-cancel"
                >
                  ✕ Cancel
                </Button>
                <Button
                  size="sm"
                  className="flex-1 text-xs font-semibold transition-smooth"
                  onClick={() => setPhase("confirmEnd")}
                  data-ocid="tracker-end-ride"
                >
                  🏁 End Ride
                </Button>
              </div>
            </>
          )}

          {phase === "confirmEnd" && (
            <div
              className="animate-fadeUp space-y-3"
              data-ocid="tracker-confirm-end"
            >
              <div className="bg-muted/40 rounded-xl p-3 text-sm space-y-1">
                <p className="text-muted-foreground text-center">
                  End ride now?
                </p>
                <p className="text-center font-display text-xl font-bold text-foreground">
                  Final fare:{" "}
                  <span className="text-gradient">₹{tracker.fare}</span>
                </p>
                <div className="flex justify-center gap-6 text-xs text-muted-foreground pt-1">
                  <span>📏 {tracker.distance.toFixed(2)} km</span>
                  <span>⏱ {tracker.formattedTime}</span>
                  <span>🌱 {tracker.co2.toFixed(3)} kg CO₂</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setPhase("riding")}
                  disabled={isEnding}
                  data-ocid="tracker-end-cancel"
                >
                  Keep Riding
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={handleEndRide}
                  disabled={isEnding}
                  data-ocid="tracker-end-confirm"
                >
                  {isEnding ? "Ending…" : "✓ Confirm End"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Cancel confirm dialog */}
      {showCancelDialog && (
        <CancelConfirmDialog
          fare={tracker.fare}
          onConfirm={handleCancelConfirm}
          onClose={() => setShowCancelDialog(false)}
        />
      )}
    </>
  );
}

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  progress?: number;
  showBar?: boolean;
  dataOcid?: string;
}

function StatCard({
  icon,
  label,
  value,
  progress,
  showBar,
  dataOcid,
}: StatCardProps) {
  return (
    <div
      className="bg-muted/40 rounded-xl p-2.5 flex flex-col gap-0.5"
      data-ocid={dataOcid}
    >
      <span className="text-xs text-muted-foreground flex items-center gap-1">
        <span aria-hidden="true">{icon}</span> {label}
      </span>
      <span className="font-display font-bold text-sm text-foreground tabular-nums">
        {value}
      </span>
      {showBar && progress !== undefined && (
        <div
          className="mt-1 h-1 rounded-full overflow-hidden bg-border"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${Math.max(4, progress * 100)}%`,
              background: "var(--gradient-primary)",
            }}
          />
        </div>
      )}
    </div>
  );
}
