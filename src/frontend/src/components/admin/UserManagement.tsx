import { getAllUsers, suspendUser } from "@/api/bikeApi";
import type { UserProfile } from "@/types";
import { Search, Shield, UserX } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function SuspendDialog({
  user,
  onClose,
  onConfirm,
}: {
  user: UserProfile;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);
    try {
      await suspendUser(user.userId);
      onConfirm();
      toast.success(user.isSuspended ? "User unsuspended" : "User suspended");
      onClose();
    } catch {
      toast.error("Action failed");
    } finally {
      setLoading(false);
    }
  }

  const action = user.isSuspended ? "Unsuspend" : "Suspend";

  return (
    <dialog
      open
      className="fixed inset-0 z-50 flex items-center justify-center p-4 m-0 bg-transparent w-full h-full max-w-none max-h-none"
    >
      <div
        className="absolute inset-0 bg-foreground/40"
        onClick={onClose}
        onKeyUp={(e) => e.key === "Escape" && onClose()}
        role="presentation"
      />
      <div className="relative bg-card rounded-2xl border border-border p-6 w-full max-w-sm animate-scaleIn">
        <h3 className="font-display text-lg font-bold mb-2">{action} User?</h3>
        <p className="text-sm text-muted-foreground mb-5">
          {user.isSuspended ? "Restore access for " : "Block access for "}
          <span className="font-semibold text-foreground">{user.fullName}</span>
          ?
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-smooth"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-2 rounded-xl text-sm font-semibold transition-smooth disabled:opacity-50 ${
              user.isSuspended
                ? "bg-primary text-primary-foreground hover:opacity-90"
                : "bg-destructive text-destructive-foreground hover:opacity-90"
            }`}
          >
            {loading ? "Processing…" : action}
          </button>
        </div>
      </div>
    </dialog>
  );
}

function UserDetailModal({
  user,
  onClose,
}: {
  user: UserProfile;
  onClose: () => void;
}) {
  const stats = [
    { label: "Total Rides", value: user.totalRides },
    { label: "Distance (km)", value: user.totalDistance.toFixed(1) },
    { label: "Total Paid", value: `₹${user.totalPaid}` },
    { label: "CO₂ Saved (kg)", value: user.co2Saved.toFixed(2) },
    { label: "Calories Burned", value: user.caloriesBurned },
    { label: "Green Score", value: user.greenScore },
  ];

  return (
    <dialog
      open
      className="fixed inset-0 z-50 flex items-center justify-center p-4 m-0 bg-transparent w-full h-full max-w-none max-h-none"
    >
      <div
        className="absolute inset-0 bg-foreground/40"
        onClick={onClose}
        onKeyUp={(e) => e.key === "Escape" && onClose()}
        role="presentation"
      />
      <div className="relative bg-card rounded-2xl border border-border p-6 w-full max-w-md animate-scaleIn">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <span className="font-display text-xl font-bold text-primary">
                {user.fullName.charAt(0)}
              </span>
            </div>
            <div>
              <p className="font-semibold text-foreground">{user.fullName}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
              <p className="text-xs text-muted-foreground">{user.phone}</p>
            </div>
          </div>
          <div className="flex gap-2">
            {user.isAdmin && (
              <span className="text-xs font-semibold px-2 py-1 rounded-full bg-primary/10 text-primary">
                Admin
              </span>
            )}
            <span
              className={`text-xs font-semibold px-2 py-1 rounded-full ${
                user.isSuspended
                  ? "bg-destructive/10 text-destructive"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {user.isSuspended ? "Suspended" : "Active"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-5">
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-muted/40 rounded-xl p-3 text-center"
            >
              <p className="font-bold text-foreground text-lg">{s.value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div className="text-xs text-muted-foreground mb-4">
          Member since{" "}
          {new Date(user.createdAt).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-smooth"
        >
          Close
        </button>
      </div>
    </dialog>
  );
}

export function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [suspendTarget, setSuspendTarget] = useState<UserProfile | null>(null);
  const [detailTarget, setDetailTarget] = useState<UserProfile | null>(null);

  useEffect(() => {
    getAllUsers()
      .then(setUsers)
      .catch(() => toast.error("Failed to load users"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-ocid="user-search"
            className="w-full pl-9 pr-3 py-2 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-card border border-border rounded-xl px-4">
          <span className="font-semibold text-foreground">{users.length}</span>{" "}
          users
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {(["a", "b", "c", "d"] as const).map((k) => (
              <div key={k} className="h-12 skeleton rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Name
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Email
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Phone
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Rides
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Joined
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Status
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr
                    key={u.userId}
                    className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                    data-ocid={`user-row-${u.userId}`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-primary">
                            {u.fullName.charAt(0)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {u.fullName}
                          </p>
                          {u.isAdmin && (
                            <span className="text-[10px] font-semibold text-primary">
                              Admin
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {u.email}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {u.phone || "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {u.totalRides}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {new Date(u.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${
                          u.isSuspended
                            ? "bg-destructive/10 text-destructive"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {u.isSuspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(u)}
                          data-ocid={`view-user-${u.userId}`}
                          className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                          aria-label="View user details"
                        >
                          <Shield className="w-4 h-4 text-primary" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSuspendTarget(u)}
                          data-ocid={`suspend-user-${u.userId}`}
                          className={`p-1.5 rounded-lg transition-colors ${
                            u.isSuspended
                              ? "hover:bg-primary/10"
                              : "hover:bg-destructive/10"
                          }`}
                          aria-label={
                            u.isSuspended ? "Unsuspend user" : "Suspend user"
                          }
                        >
                          <UserX
                            className={`w-4 h-4 ${
                              u.isSuspended
                                ? "text-primary"
                                : "text-destructive"
                            }`}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-12 text-muted-foreground text-sm"
                    >
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {suspendTarget && (
        <SuspendDialog
          user={suspendTarget}
          onClose={() => setSuspendTarget(null)}
          onConfirm={() =>
            setUsers((prev) =>
              prev.map((u) =>
                u.userId === suspendTarget.userId
                  ? { ...u, isSuspended: !u.isSuspended }
                  : u,
              ),
            )
          }
        />
      )}

      {detailTarget && (
        <UserDetailModal
          user={detailTarget}
          onClose={() => setDetailTarget(null)}
        />
      )}
    </div>
  );
}
