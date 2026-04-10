import { cancelBooking } from "@/api/bikeApi";
import type { Booking } from "@/types";
import { AlertTriangle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type CancelStatus = "beforeUnlock" | "withinFive" | "midRide";

interface Props {
  booking: Booking;
  cancelStatus: CancelStatus;
  elapsedSeconds?: number;
  onConfirm: (updatedBooking: Booking) => void;
  onCancel: () => void;
}

function getCancellationDetails(
  status: CancelStatus,
  bikeRate: number,
  elapsedSeconds = 0,
): { fee: number; label: string; note: string } {
  if (status === "beforeUnlock") {
    return {
      fee: 0,
      label: "₹0 — No charge",
      note: "You will receive a full refund within 3–5 business days.",
    };
  }
  if (status === "withinFive") {
    return {
      fee: 10,
      label: "₹10 — Small unlock fee applies",
      note: `Refund of ₹${(Math.ceil(elapsedSeconds / 1800) * bikeRate - 10).toFixed(0)} within 3–5 business days.`,
    };
  }
  const timeCharge = Math.ceil(elapsedSeconds / 1800) * bikeRate;
  const total = timeCharge + 10;
  return {
    fee: total,
    label: `₹${total} (₹${timeCharge} ride time + ₹10 fee)`,
    note: "No refund for completed ride time. ₹10 cancellation fee. Remaining balance refunded within 3–5 business days.",
  };
}

export function CancelDialog({
  booking,
  cancelStatus,
  elapsedSeconds = 0,
  onConfirm,
  onCancel,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const details = getCancellationDetails(
    cancelStatus,
    booking.bikeRate,
    elapsedSeconds,
  );

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onCancel();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onCancel]);

  async function handleConfirm() {
    setIsLoading(true);
    setError("");
    try {
      const updated = await cancelBooking(booking.bookingId);
      onConfirm(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel booking");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={(e) =>
        e.target === dialogRef.current && dialogRef.current?.close()
      }
      onKeyUp={(e) => e.key === "Escape" && dialogRef.current?.close()}
      className="fixed inset-0 m-auto w-full max-w-sm rounded-2xl bg-card border border-border shadow-2xl backdrop:bg-foreground/30 backdrop:backdrop-blur-sm p-0 animate-scaleIn"
      data-ocid="cancel-dialog"
    >
      <div className="p-6">
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-destructive" />
        </div>

        {/* Title */}
        <h3 className="font-display text-xl font-bold text-foreground text-center mb-1">
          Cancel Booking?
        </h3>
        <p className="text-muted-foreground text-sm text-center mb-5">
          This action cannot be undone.
        </p>

        {/* Fee breakdown */}
        <div className="bg-muted/40 border border-border rounded-xl p-4 mb-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Cancellation Fee
            </span>
            <span
              className={`text-sm font-bold ${details.fee === 0 ? "text-primary" : "text-destructive"}`}
            >
              {details.label}
            </span>
          </div>
          {cancelStatus === "midRide" && (
            <>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Ride time ({Math.ceil(elapsedSeconds / 60)} min)</span>
                <span>
                  ₹{Math.ceil(elapsedSeconds / 1800) * booking.bikeRate}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Cancellation fee</span>
                <span>₹10</span>
              </div>
            </>
          )}
          <div className="border-t border-border pt-2 mt-2">
            <p className="text-xs text-muted-foreground leading-relaxed">
              {details.note}
            </p>
          </div>
        </div>

        {/* Refund note */}
        <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 mb-5">
          <span className="text-blue-500 text-sm mt-0.5">ℹ️</span>
          <p className="text-xs text-blue-700">
            Refund within 3–5 business days to your original payment method.
          </p>
        </div>

        {error && (
          <p className="text-destructive text-sm text-center mb-4 bg-destructive/10 rounded-lg p-2">
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex-1 py-3 rounded-xl border border-border bg-muted text-sm font-semibold text-muted-foreground hover:bg-muted/70 transition-smooth"
            data-ocid="cancel-dialog-keep"
          >
            Keep Booking
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-xl bg-destructive text-destructive-foreground font-semibold text-sm transition-smooth hover:bg-destructive/90 disabled:opacity-60 flex items-center justify-center gap-2"
            data-ocid="cancel-dialog-confirm"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-destructive-foreground/30 border-t-destructive-foreground rounded-full animate-spin-slow" />
                Cancelling...
              </>
            ) : (
              "Yes, Cancel"
            )}
          </button>
        </div>
      </div>
    </dialog>
  );
}
