import { getUserBookings } from "@/api/bikeApi";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Booking } from "@/types";
import { ArrowDownLeft, ArrowUpRight, CreditCard, Wallet } from "lucide-react";
import { useEffect, useState } from "react";

function PaymentSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center justify-between p-4 border border-border rounded-xl"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="w-9 h-9 rounded-lg" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-32 rounded" />
              <Skeleton className="h-3 w-20 rounded" />
            </div>
          </div>
          <Skeleton className="h-5 w-16 rounded" />
        </div>
      ))}
    </div>
  );
}

type PaymentEntry = {
  id: string;
  amount: number;
  date: number;
  method: string;
  status: "captured" | "refund_pending" | "refunded";
  bookingId: string;
};

function mapBookingToPayment(b: Booking): PaymentEntry | null {
  if (!b.stripePaymentId) return null;
  return {
    id: b.stripePaymentId,
    amount: b.actualFare ?? b.estimatedFare,
    date: b.createdAt,
    method: "Card",
    status:
      b.status === "cancelled" && b.cancellationFee > 0
        ? "refund_pending"
        : "captured",
    bookingId: b.bookingId,
  };
}

function statusBadge(status: PaymentEntry["status"]) {
  if (status === "captured")
    return (
      <Badge
        variant="outline"
        className="text-[10px] bg-primary/10 text-primary border-primary/30"
      >
        Paid
      </Badge>
    );
  if (status === "refund_pending")
    return (
      <Badge
        variant="outline"
        className="text-[10px] bg-yellow-50 text-yellow-700 border-yellow-300"
      >
        Refund Pending
      </Badge>
    );
  return (
    <Badge
      variant="outline"
      className="text-[10px] bg-secondary text-secondary-foreground border-secondary/50"
    >
      Refunded
    </Badge>
  );
}

export function WalletTab() {
  const [payments, setPayments] = useState<PaymentEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserBookings()
      .then((bookings) => {
        const mapped = bookings
          .map(mapBookingToPayment)
          .filter((p): p is PaymentEntry => p !== null);
        setPayments(mapped);
      })
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, []);

  const totalSpent = payments
    .filter((p) => p.status === "captured")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Wallet
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your payment history and balance
        </p>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Wallet balance */}
        <div
          className="rounded-2xl p-6 text-primary-foreground"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.42 0.16 142) 0%, oklch(0.55 0.18 142) 100%)",
          }}
        >
          <div className="flex items-center gap-2 mb-4 opacity-80">
            <Wallet className="w-4 h-4" />
            <span className="text-sm font-medium">Wallet Balance</span>
          </div>
          <p className="font-display text-4xl font-bold">₹0</p>
          <p className="text-xs opacity-70 mt-2">Top-up coming soon</p>
        </div>

        {/* Total spent */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4 text-muted-foreground">
            <CreditCard className="w-4 h-4" />
            <span className="text-sm font-medium">Total Spent</span>
          </div>
          <p className="font-display text-4xl font-bold text-foreground">
            ₹{loading ? "—" : totalSpent.toFixed(0)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {payments.length} transactions
          </p>
        </div>
      </div>

      {/* Payment history */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-foreground mb-4">
          Payment History
        </h2>

        {loading ? (
          <PaymentSkeleton />
        ) : payments.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-12 gap-3 text-center"
            data-ocid="empty-payments"
          >
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">
                No payments yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Your payment records will appear here after your first booking.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {payments.map((payment) => {
              const date = new Date(payment.date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              });
              const isRefund = payment.status === "refund_pending";
              return (
                <div
                  key={payment.id}
                  data-ocid="payment-row"
                  className="flex items-center justify-between p-3.5 bg-muted/40 rounded-xl hover:bg-muted/60 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isRefund ? "bg-yellow-100" : "bg-primary/10"
                      }`}
                    >
                      {isRefund ? (
                        <ArrowDownLeft className="w-4 h-4 text-yellow-600" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        Booking #{payment.bookingId.slice(-6)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {date} · {payment.method}
                      </p>
                      {isRefund && (
                        <p className="text-xs text-yellow-600 mt-0.5">
                          Refund expected in 3–5 business days
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span
                      className={`text-sm font-bold ${isRefund ? "text-yellow-600" : "text-foreground"}`}
                    >
                      {isRefund ? "+" : "-"}₹{payment.amount.toFixed(0)}
                    </span>
                    {statusBadge(payment.status)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
