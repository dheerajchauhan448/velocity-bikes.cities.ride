import { confirmPayment, startRide } from "@/api/bikeApi";
import { useAppStore } from "@/store/appStore";
import type { Booking } from "@/types";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type PaymentMethod = "card" | "upi" | "netbanking" | "wallet";
type Stage = "method" | "details" | "processing" | "success" | "failed";

const BANKS = ["SBI", "HDFC", "ICICI", "Axis", "PNB", "Kotak", "BOB", "Canara"];
const UPI_SUFFIXES = ["@okaxis", "@okicici", "@paytm", "@ybl", "@upi"];

interface Props {
  booking: Booking;
  onClose: () => void;
}

export function PaymentGateway({ booking, onClose }: Props) {
  const { setActiveRide, showTracker } = useAppStore();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [stage, setStage] = useState<Stage>("method");
  const [method, setMethod] = useState<PaymentMethod>("card");

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});

  // UPI state
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");

  // Net banking
  const [selectedBank, setSelectedBank] = useState("");

  // Processing
  const [progress, setProgress] = useState(0);
  const [processingStep, setProcessingStep] = useState(0);

  // Result
  const [transactionId, setTransactionId] = useState("");
  const [failReason, setFailReason] = useState("");

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // Simulate processing
  useEffect(() => {
    if (stage !== "processing") return;
    setProgress(0);
    setProcessingStep(0);

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 2;
      });
    }, 60);

    const s1 = setTimeout(() => setProcessingStep(1), 800);
    const s2 = setTimeout(() => setProcessingStep(2), 1600);
    const s3 = setTimeout(() => setProcessingStep(3), 2400);

    const finish = setTimeout(async () => {
      try {
        const mockStripeId = `pi_${Date.now()}_mock`;
        await confirmPayment(booking.bookingId, mockStripeId);
        setTransactionId(mockStripeId);
        setStage("success");
      } catch {
        setFailReason("Payment confirmation failed. Please try again.");
        setStage("failed");
      }
    }, 3200);

    return () => {
      clearInterval(interval);
      clearTimeout(s1);
      clearTimeout(s2);
      clearTimeout(s3);
      clearTimeout(finish);
    };
  }, [stage, booking.bookingId]);

  function canDismiss() {
    return stage === "success" || stage === "failed";
  }

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (canDismiss() && e.target === dialogRef.current) onClose();
  }

  function formatCard(val: string) {
    return val
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();
  }

  function formatExpiry(val: string) {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  function luhnCheck(num: string): boolean {
    const digits = num.replace(/\s/g, "");
    if (digits.length !== 16) return false;
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
      let n = Number.parseInt(digits[i]);
      if ((digits.length - i) % 2 === 0) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
    }
    return sum % 10 === 0;
  }

  function validateCard(): boolean {
    const errors: Record<string, string> = {};
    if (!luhnCheck(cardNumber)) errors.cardNumber = "Invalid card number";
    if (!cardName.trim()) errors.cardName = "Name is required";
    const [mm, yy] = cardExpiry.split("/");
    const now = new Date();
    const expYear = 2000 + Number.parseInt(yy ?? "0");
    const expMonth = Number.parseInt(mm ?? "0");
    if (
      !mm ||
      !yy ||
      expYear < now.getFullYear() ||
      (expYear === now.getFullYear() && expMonth < now.getMonth() + 1)
    ) {
      errors.cardExpiry = "Invalid or expired date";
    }
    if (!cardCvv || cardCvv.length < 3) errors.cardCvv = "Invalid CVV";
    setCardErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function validateUpi(): boolean {
    const valid = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(upiId);
    setUpiError(valid ? "" : "Enter a valid UPI ID (e.g. name@okaxis)");
    return valid;
  }

  function handlePay() {
    if (method === "card" && !validateCard()) return;
    if (method === "upi" && !validateUpi()) return;
    if (method === "netbanking" && !selectedBank) return;
    setStage("processing");
  }

  async function handleStartRide() {
    try {
      const ride = await startRide(booking.bookingId);
      setActiveRide(ride, booking);
      showTracker();
      onClose();
    } catch {
      onClose();
    }
  }

  const methodOptions: {
    id: PaymentMethod;
    emoji: string;
    label: string;
    desc: string;
  }[] = [
    {
      id: "card",
      emoji: "💳",
      label: "Credit / Debit Card",
      desc: "Visa, Mastercard, RuPay",
    },
    { id: "upi", emoji: "📱", label: "UPI", desc: "GPay, PhonePe, Paytm" },
    {
      id: "netbanking",
      emoji: "🏦",
      label: "Net Banking",
      desc: "All major banks",
    },
    { id: "wallet", emoji: "👛", label: "Wallet", desc: "Paytm, Amazon Pay" },
  ];

  const cardDisplayNumber = cardNumber || "•••• •••• •••• ••••";
  const cardDisplayName = cardName || "CARDHOLDER NAME";
  const cardDisplayExpiry = cardExpiry || "MM/YY";

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      onKeyUp={(e) => e.key === "Escape" && canDismiss() && onClose()}
      className="fixed inset-0 m-auto w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-card border border-border shadow-2xl backdrop:bg-foreground/30 backdrop:backdrop-blur-sm p-0 animate-scaleIn"
      data-ocid="payment-gateway-modal"
    >
      {/* Header */}
      {stage !== "success" && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display text-lg font-bold text-foreground">
            {stage === "method" && "Complete Your Payment"}
            {stage === "details" && "Payment Details"}
            {stage === "processing" && "Processing..."}
            {stage === "failed" && "Payment Failed"}
          </h2>
          {canDismiss() && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-muted hover:bg-muted/70 transition-smooth"
              aria-label="Close payment modal"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      <div className="px-6 py-5">
        {/* Amount display */}
        {(stage === "method" || stage === "details") && (
          <div className="text-center mb-6">
            <p className="text-muted-foreground text-sm">Amount to pay</p>
            <p className="font-display text-4xl font-bold text-primary">
              ₹{booking.estimatedFare}
            </p>
          </div>
        )}

        {/* ── Stage: Method Selection ── */}
        {stage === "method" && (
          <div className="animate-fadeUp">
            <div className="space-y-2 mb-6">
              {methodOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMethod(opt.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-smooth ${
                    method === opt.id
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border bg-background hover:border-primary/40"
                  }`}
                  data-ocid={`payment-method-${opt.id}`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {opt.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{opt.desc}</p>
                  </div>
                  {method === opt.id && (
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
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
                </button>
              ))}
            </div>

            <SecurityBadges />

            <button
              type="button"
              onClick={() => setStage("details")}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-smooth hover:bg-primary/90"
              data-ocid="payment-continue"
            >
              Continue
            </button>
          </div>
        )}

        {/* ── Stage: Details (Card / UPI / NB / Wallet) ── */}
        {stage === "details" && (
          <div className="animate-fadeUp">
            {method === "card" && (
              <>
                {/* Animated card preview */}
                <div
                  className="relative w-full h-36 rounded-2xl mb-6 p-5 overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.35 0.15 142), oklch(0.54 0.15 142))",
                  }}
                >
                  <div
                    className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20"
                    style={{
                      background: "oklch(0.7 0.1 142)",
                      transform: "translate(30%, -30%)",
                    }}
                  />
                  <div
                    className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-20"
                    style={{
                      background: "oklch(0.7 0.1 142)",
                      transform: "translate(-30%, 30%)",
                    }}
                  />
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-6 rounded-sm bg-yellow-400/80" />
                    <div className="ml-auto text-primary-foreground/80 text-xs font-mono">
                      VISA
                    </div>
                  </div>
                  <p className="text-primary-foreground font-mono text-base tracking-widest mb-2">
                    {cardDisplayNumber}
                  </p>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-primary-foreground/60 text-[9px] uppercase tracking-wider">
                        Card Holder
                      </p>
                      <p className="text-primary-foreground text-xs font-semibold uppercase truncate max-w-[140px]">
                        {cardDisplayName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-primary-foreground/60 text-[9px] uppercase tracking-wider">
                        Expires
                      </p>
                      <p className="text-primary-foreground text-xs font-mono">
                        {cardDisplayExpiry}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div>
                    <label
                      className="text-xs font-semibold text-muted-foreground mb-1 block"
                      htmlFor="card-number"
                    >
                      Card Number
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={(e) =>
                        setCardNumber(formatCard(e.target.value))
                      }
                      className={`w-full px-3 py-2.5 rounded-xl border bg-background text-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth ${cardErrors.cardNumber ? "border-destructive" : "border-input"}`}
                      data-ocid="card-number-input"
                    />
                    {cardErrors.cardNumber && (
                      <p className="text-destructive text-xs mt-1">
                        {cardErrors.cardNumber}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      className="text-xs font-semibold text-muted-foreground mb-1 block"
                      htmlFor="card-name"
                    >
                      Cardholder Name
                    </label>
                    <input
                      id="card-name"
                      type="text"
                      placeholder="John Doe"
                      value={cardName}
                      onChange={(e) =>
                        setCardName(e.target.value.toUpperCase())
                      }
                      className={`w-full px-3 py-2.5 rounded-xl border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth ${cardErrors.cardName ? "border-destructive" : "border-input"}`}
                      data-ocid="card-name-input"
                    />
                    {cardErrors.cardName && (
                      <p className="text-destructive text-xs mt-1">
                        {cardErrors.cardName}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        className="text-xs font-semibold text-muted-foreground mb-1 block"
                        htmlFor="card-expiry"
                      >
                        Expiry
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) =>
                          setCardExpiry(formatExpiry(e.target.value))
                        }
                        className={`w-full px-3 py-2.5 rounded-xl border bg-background text-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth ${cardErrors.cardExpiry ? "border-destructive" : "border-input"}`}
                        data-ocid="card-expiry-input"
                      />
                      {cardErrors.cardExpiry && (
                        <p className="text-destructive text-xs mt-1">
                          {cardErrors.cardExpiry}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        className="text-xs font-semibold text-muted-foreground mb-1 block"
                        htmlFor="card-cvv"
                      >
                        CVV
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        placeholder="•••"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) =>
                          setCardCvv(e.target.value.replace(/\D/g, ""))
                        }
                        className={`w-full px-3 py-2.5 rounded-xl border bg-background text-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth ${cardErrors.cardCvv ? "border-destructive" : "border-input"}`}
                        data-ocid="card-cvv-input"
                      />
                      {cardErrors.cardCvv && (
                        <p className="text-destructive text-xs mt-1">
                          {cardErrors.cardCvv}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {method === "upi" && (
              <div className="mb-6">
                <label
                  className="text-xs font-semibold text-muted-foreground mb-1 block"
                  htmlFor="upi-id"
                >
                  UPI ID
                </label>
                <input
                  id="upi-id"
                  type="text"
                  placeholder="yourname@okaxis"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-smooth ${upiError ? "border-destructive" : "border-input"}`}
                  data-ocid="upi-id-input"
                />
                {upiError && (
                  <p className="text-destructive text-xs mt-1">{upiError}</p>
                )}
                <div className="flex flex-wrap gap-2 mt-3">
                  {UPI_SUFFIXES.map((suffix) => (
                    <button
                      key={suffix}
                      type="button"
                      onClick={() =>
                        setUpiId((prev) => {
                          const base = prev.split("@")[0] || "yourname";
                          return `${base}${suffix}`;
                        })
                      }
                      className="px-3 py-1 text-xs rounded-full border border-primary/30 bg-primary/5 text-primary font-semibold hover:bg-primary/10 transition-smooth"
                      data-ocid={`upi-suffix-${suffix.slice(1)}`}
                    >
                      {suffix}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {method === "netbanking" && (
              <div className="mb-6">
                <p className="text-sm font-semibold text-foreground mb-3">
                  Select your bank
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {BANKS.map((bank) => (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={`p-3 rounded-xl border text-xs font-semibold transition-smooth ${
                        selectedBank === bank
                          ? "border-primary bg-primary/5 text-primary shadow-sm"
                          : "border-border bg-background text-foreground hover:border-primary/40"
                      }`}
                      data-ocid={`bank-${bank.toLowerCase()}`}
                    >
                      {bank}
                    </button>
                  ))}
                </div>
                {method === "netbanking" && !selectedBank && (
                  <p className="text-muted-foreground text-xs mt-2">
                    Please select a bank to proceed
                  </p>
                )}
              </div>
            )}

            {method === "wallet" && (
              <div className="mb-6">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: "Paytm", emoji: "💙" },
                    { name: "Amazon Pay", emoji: "🟠" },
                    { name: "PhonePe", emoji: "💜" },
                    { name: "Mobikwik", emoji: "❤️" },
                  ].map((w) => (
                    <button
                      key={w.name}
                      type="button"
                      onClick={() => setSelectedBank(w.name)}
                      className={`p-3 rounded-xl border text-sm font-semibold transition-smooth flex items-center gap-2 ${
                        selectedBank === w.name
                          ? "border-primary bg-primary/5 text-primary shadow-sm"
                          : "border-border bg-background hover:border-primary/40"
                      }`}
                    >
                      <span>{w.emoji}</span>
                      <span className="truncate">{w.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <SecurityBadges />

            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setStage("method")}
                className="px-4 py-3 rounded-xl border border-border bg-muted text-sm font-semibold text-muted-foreground hover:bg-muted/70 transition-smooth"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handlePay}
                disabled={method === "netbanking" && !selectedBank}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-smooth hover:bg-primary/90 disabled:opacity-50"
                data-ocid="payment-pay-btn"
              >
                Pay ₹{booking.estimatedFare}
              </button>
            </div>
          </div>
        )}

        {/* ── Stage: Processing ── */}
        {stage === "processing" && (
          <div className="animate-fadeUp py-4 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
            </div>
            <p className="font-semibold text-foreground mb-6">
              Processing your payment...
            </p>

            <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-6">
              <div
                className="h-full bg-primary rounded-full transition-all duration-200 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-center gap-4">
              {["Encrypting", "Verifying", "Confirming"].map((label, i) => (
                <div key={label} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-smooth ${
                      processingStep > i
                        ? "border-primary bg-primary text-primary-foreground"
                        : processingStep === i
                          ? "border-primary text-primary bg-primary/10 animate-pulseRing"
                          : "border-border text-muted-foreground bg-muted"
                    }`}
                  >
                    {processingStep > i ? "✓" : i + 1}
                  </div>
                  <span
                    className={`text-[10px] font-semibold ${processingStep > i ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Stage: Success ── */}
        {stage === "success" && (
          <div
            className="animate-fadeUp text-center -mx-6 -mb-5 px-6 pb-6 pt-6"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.95 0.05 142), oklch(0.98 0.02 142))",
            }}
          >
            <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-10 h-10"
                viewBox="0 0 50 50"
                fill="none"
                aria-label="Payment successful"
              >
                <title>Payment successful</title>
                <circle
                  cx="25"
                  cy="25"
                  r="22"
                  className="stroke-primary"
                  strokeWidth="3"
                  fill="none"
                />
                <polyline
                  points="14,25 22,33 37,17"
                  className="stroke-primary animate-checkMark"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  strokeDasharray="100"
                />
              </svg>
            </div>

            <h3 className="font-display text-2xl font-bold text-primary mb-1">
              Payment Successful!
            </h3>
            <p className="text-muted-foreground text-sm mb-5">
              Your booking is confirmed
            </p>

            <div className="bg-card border border-border rounded-xl p-4 text-left space-y-2.5 mb-6">
              <ReceiptRow
                label="Transaction ID"
                value={`${transactionId.slice(0, 24)}...`}
                mono
              />
              <ReceiptRow label="Amount" value={`₹${booking.estimatedFare}`} />
              <ReceiptRow
                label="Payment Method"
                value={
                  method === "card"
                    ? "Card"
                    : method === "upi"
                      ? "UPI"
                      : method === "netbanking"
                        ? "Net Banking"
                        : "Wallet"
                }
              />
              <ReceiptRow
                label="Time"
                value={new Date().toLocaleTimeString()}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-3 rounded-xl border border-primary/30 bg-card text-primary text-sm font-semibold hover:bg-primary/5 transition-smooth"
              >
                View Booking
              </button>
              <button
                type="button"
                onClick={handleStartRide}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-smooth hover:bg-primary/90"
                data-ocid="payment-start-ride"
              >
                Start Your Ride →
              </button>
            </div>
          </div>
        )}

        {/* ── Stage: Failed ── */}
        {stage === "failed" && (
          <div className="animate-fadeUp text-center py-4">
            <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-10 h-10 text-destructive"
                fill="none"
                viewBox="0 0 50 50"
                aria-label="Payment failed"
              >
                <title>Payment failed</title>
                <circle
                  cx="25"
                  cy="25"
                  r="22"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <line
                  x1="16"
                  y1="16"
                  x2="34"
                  y2="34"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="34"
                  y1="16"
                  x2="16"
                  y2="34"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <h3 className="font-display text-xl font-bold text-destructive mb-2">
              Payment Failed
            </h3>
            <p className="text-muted-foreground text-sm mb-6">
              {failReason || "Something went wrong. Please try again."}
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setStage("details");
                  setProgress(0);
                  setProcessingStep(0);
                }}
                className="flex-1 py-3 rounded-xl border border-border bg-muted text-sm font-semibold text-foreground hover:bg-muted/70 transition-smooth"
                data-ocid="payment-retry"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => {
                  setStage("method");
                  setProgress(0);
                  setProcessingStep(0);
                }}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-smooth hover:bg-primary/90"
                data-ocid="payment-try-different"
              >
                Try Different Method
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

function SecurityBadges() {
  return (
    <div className="flex items-center justify-center gap-4 py-3 mb-4">
      {[
        { icon: "🔒", label: "SSL Encrypted" },
        { icon: "🛡", label: "PCI DSS" },
        { icon: "✅", label: "Stripe Verified" },
      ].map(({ icon, label }) => (
        <div
          key={label}
          className="flex items-center gap-1 text-[10px] text-muted-foreground font-semibold"
        >
          <span>{icon}</span>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function ReceiptRow({
  label,
  value,
  mono = false,
}: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-muted-foreground shrink-0">{label}</span>
      <span
        className={`text-xs font-semibold text-foreground truncate ${mono ? "font-mono text-[10px]" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}
