import { createBooking } from "@/api/bikeApi";
import { PaymentGateway } from "@/components/payment/PaymentGateway";
import { useAppStore } from "@/store/appStore";
import type { BikeType, City, Station } from "@/types";
import type { Booking } from "@/types";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const CITY_LABELS: Record<City, { label: string; emoji: string }> = {
  chandigarh: { label: "Chandigarh", emoji: "🏛️" },
  panchkula: { label: "Panchkula", emoji: "🌿" },
  mohali: { label: "Mohali", emoji: "🏗️" },
};

const BIKE_TYPES: {
  type: BikeType;
  emoji: string;
  label: string;
  rate: number;
  tagline: string;
}[] = [
  {
    type: "standard",
    emoji: "🚲",
    label: "Standard",
    rate: 20,
    tagline: "Good for commutes",
  },
  {
    type: "ebike",
    emoji: "⚡",
    label: "E-Bike",
    rate: 40,
    tagline: "Faster, powered assist",
  },
  {
    type: "sport",
    emoji: "🏎️",
    label: "Sport",
    rate: 30,
    tagline: "Performance riding",
  },
];

const DURATIONS = [30, 60, 90, 120];

function availabilityBadgeClass(n: number) {
  if (n >= 8) return "bg-primary/10 text-primary border-primary/30";
  if (n >= 2) return "bg-yellow-50 text-yellow-700 border-yellow-200";
  return "bg-red-50 text-destructive border-red-200";
}

function StepIndicator({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-1 mb-6">
      {[1, 2, 3].map((s) => (
        <div key={s} className="flex items-center gap-1">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border transition-smooth ${
              s < step
                ? "bg-primary text-primary-foreground border-primary"
                : s === step
                  ? "border-primary text-primary bg-primary/10"
                  : "border-border text-muted-foreground bg-muted"
            }`}
          >
            {s < step ? "✓" : s}
          </div>
          {s < 3 && (
            <div
              className={`h-px w-8 transition-smooth ${s < step ? "bg-primary" : "bg-border"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export function BookingModal() {
  const {
    stations,
    closeBookingModal,
    activeBookingTarget,
    isAuthenticated,
    openAuthModal,
  } = useAppStore();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [step, setStep] = useState(1);
  const [selectedCity, setSelectedCity] = useState<City>("chandigarh");
  const [selectedStationId, setSelectedStationId] = useState<string>("");
  const [selectedBikeType, setSelectedBikeType] =
    useState<BikeType>("standard");
  const [selectedDuration, setSelectedDuration] = useState(30);
  const [isCreating, setIsCreating] = useState(false);
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [error, setError] = useState("");

  // biome-ignore lint/correctness/useExhaustiveDependencies: mount-only init from snapshot values
  useEffect(() => {
    if (!isAuthenticated) {
      closeBookingModal();
      openAuthModal("login");
      return;
    }
    if (activeBookingTarget) {
      const target = stations.find(
        (s) => s.stationId === activeBookingTarget.stationId,
      );
      if (target) {
        setSelectedCity(target.city);
        setSelectedStationId(target.stationId);
      }
    }
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => closeBookingModal();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [closeBookingModal]);

  const cityStations = useMemo(
    () => stations.filter((s) => s.city === selectedCity),
    [stations, selectedCity],
  );

  const stationCounts = useMemo(() => {
    const counts: Record<City, number> = {
      chandigarh: 0,
      panchkula: 0,
      mohali: 0,
    };
    for (const s of stations) counts[s.city]++;
    return counts;
  }, [stations]);

  const selectedStation =
    stations.find((s) => s.stationId === selectedStationId) ?? null;
  const bikeRate =
    BIKE_TYPES.find((b) => b.type === selectedBikeType)?.rate ?? 20;
  const estimatedFare = Math.ceil(selectedDuration / 30) * bikeRate;

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) dialogRef.current?.close();
  }

  function bikeAvailable(type: BikeType, station: Station | null): boolean {
    if (!station) return false;
    if (type === "ebike") return station.availableEbikes > 0;
    return station.availableBikes > 0;
  }

  async function handleConfirmAndPay() {
    if (!selectedStation) return;
    setIsCreating(true);
    setError("");
    try {
      const booking = await createBooking(
        selectedStationId,
        selectedBikeType,
        selectedDuration,
      );
      setCreatedBooking(booking);
      setShowPayment(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create booking");
    } finally {
      setIsCreating(false);
    }
  }

  if (showPayment && createdBooking) {
    return (
      <PaymentGateway
        booking={createdBooking}
        onClose={() => {
          setShowPayment(false);
          closeBookingModal();
        }}
      />
    );
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      onKeyUp={(e) => e.key === "Escape" && dialogRef.current?.close()}
      className="fixed inset-0 m-auto w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-card border border-border shadow-2xl backdrop:bg-foreground/30 backdrop:backdrop-blur-sm p-0 animate-scaleIn"
      data-ocid="booking-modal"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-card border-b border-border">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Book a Bike
          </h2>
          <p className="text-xs text-muted-foreground">
            {step === 1
              ? "Select city & station"
              : step === 2
                ? "Choose bike & duration"
                : "Review & confirm"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="w-8 h-8 rounded-full flex items-center justify-center bg-muted hover:bg-muted/70 transition-smooth"
          aria-label="Close booking modal"
          data-ocid="booking-modal-close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-6 py-5">
        <StepIndicator step={step} />

        {/* Step 1 — City & Station */}
        {step === 1 && (
          <div className="animate-fadeUp">
            <div className="flex gap-2 mb-5">
              {(["chandigarh", "panchkula", "mohali"] as City[]).map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    setSelectedCity(city);
                    setSelectedStationId("");
                  }}
                  className={`flex-1 py-2 px-2 rounded-xl text-xs font-semibold border transition-smooth ${
                    selectedCity === city
                      ? "bg-primary text-primary-foreground border-primary shadow-md"
                      : "bg-muted border-border text-muted-foreground hover:bg-muted/70"
                  }`}
                  data-ocid={`city-tab-${city}`}
                >
                  {CITY_LABELS[city].emoji} {CITY_LABELS[city].label}
                  <span className="block text-[10px] opacity-70 mt-0.5">
                    {stationCounts[city]} stations
                  </span>
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {cityStations.length === 0 && (
                <p className="text-center text-muted-foreground text-sm py-8">
                  No stations available in this city yet.
                </p>
              )}
              {cityStations.map((station) => (
                <button
                  key={station.stationId}
                  type="button"
                  onClick={() => setSelectedStationId(station.stationId)}
                  className={`w-full text-left p-3 rounded-xl border transition-smooth ${
                    selectedStationId === station.stationId
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border bg-background hover:border-primary/40 hover:bg-muted/40"
                  }`}
                  data-ocid={`station-select-${station.stationId}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {station.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {station.area}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-2 shrink-0">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${availabilityBadgeClass(station.availableBikes)}`}
                      >
                        {station.availableBikes} bikes
                      </span>
                      {selectedStationId === station.stationId && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <svg
                            className="w-3 h-3 text-primary-foreground"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                            aria-label="Selected"
                          >
                            <title>Selected</title>
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!selectedStationId}
              onClick={() => setStep(2)}
              className="mt-5 w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-smooth hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed"
              data-ocid="booking-step1-next"
            >
              Next: Choose Bike →
            </button>
          </div>
        )}

        {/* Step 2 — Bike Type & Duration */}
        {step === 2 && (
          <div className="animate-fadeUp">
            <div className="space-y-3 mb-6">
              {BIKE_TYPES.map((bike) => {
                const available = bikeAvailable(bike.type, selectedStation);
                return (
                  <button
                    key={bike.type}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedBikeType(bike.type)}
                    className={`w-full text-left p-4 rounded-xl border transition-smooth ${
                      !available
                        ? "opacity-40 cursor-not-allowed border-border bg-muted"
                        : selectedBikeType === bike.type
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border bg-background hover:border-primary/40"
                    }`}
                    data-ocid={`bike-type-${bike.type}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{bike.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground">
                          {bike.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {bike.tagline}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-primary">
                          ₹{bike.rate}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          /30 min
                        </p>
                      </div>
                      {selectedBikeType === bike.type && available && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <svg
                            className="w-3 h-3 text-primary-foreground"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                            aria-label="Selected"
                          >
                            <title>Selected</title>
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mb-6">
              <p className="text-sm font-semibold text-foreground mb-3">
                Duration
              </p>
              <div className="grid grid-cols-4 gap-2">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDuration(d)}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-smooth ${
                      selectedDuration === d
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40"
                    }`}
                    data-ocid={`duration-${d}`}
                  >
                    {d}m
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 mb-5 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Estimated fare
              </span>
              <span className="text-xl font-display font-bold text-primary">
                ₹{estimatedFare}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-3 rounded-xl border border-border bg-muted text-sm font-semibold text-muted-foreground hover:bg-muted/70 transition-smooth"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-smooth hover:bg-primary/90"
                data-ocid="booking-step2-next"
              >
                Next: Review Summary →
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Summary */}
        {step === 3 && (
          <div className="animate-fadeUp">
            <div className="bg-muted/40 border border-border rounded-xl p-4 space-y-3 mb-6">
              <SummaryRow
                label="City"
                value={`${CITY_LABELS[selectedCity].emoji} ${CITY_LABELS[selectedCity].label}`}
              />
              <SummaryRow
                label="Station"
                value={selectedStation?.name ?? "—"}
              />
              <SummaryRow
                label="Bike Type"
                value={
                  BIKE_TYPES.find((b) => b.type === selectedBikeType)?.label ??
                  "—"
                }
              />
              <SummaryRow
                label="Duration"
                value={`${selectedDuration} minutes`}
              />
              <SummaryRow label="Rate" value={`₹${bikeRate} / 30 min`} />
              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">
                  Estimated Fare
                </span>
                <span className="text-2xl font-display font-bold text-primary">
                  ₹{estimatedFare}
                </span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center mb-5 bg-muted/40 rounded-lg px-3 py-2">
              ⚠️ Final fare is based on actual ride time
            </p>

            {error && (
              <p className="text-destructive text-sm text-center mb-4 bg-destructive/10 rounded-lg p-2">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-3 rounded-xl border border-border bg-muted text-sm font-semibold text-muted-foreground hover:bg-muted/70 transition-smooth"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={isCreating}
                onClick={handleConfirmAndPay}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-smooth hover:bg-primary/90 disabled:opacity-60 flex items-center justify-center gap-2"
                data-ocid="booking-confirm-pay"
              >
                {isCreating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin-slow" />
                    Creating...
                  </>
                ) : (
                  `Confirm & Pay ₹${estimatedFare}`
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}
