import {
  adminUpdateStation,
  createStation,
  deleteStation,
  getStations,
} from "@/api/bikeApi";
import type { City, Station, StationStatus } from "@/types";
import { Edit, PlusCircle, RefreshCw, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const statusColors: Record<StationStatus, string> = {
  active: "bg-primary/10 text-primary",
  maintenance: "bg-amber-100 text-amber-700",
  offline: "bg-destructive/10 text-destructive",
};

const STATUS_OPTIONS: StationStatus[] = ["active", "maintenance", "offline"];
const CITIES: Array<City | "all"> = [
  "all",
  "chandigarh",
  "panchkula",
  "mohali",
];

function EditModal({
  station,
  onClose,
  onSave,
}: {
  station: Station;
  onClose: () => void;
  onSave: (updated: Station) => void;
}) {
  const [form, setForm] = useState({ ...station });
  const [loading, setLoading] = useState(false);

  function update<K extends keyof Station>(key: K, val: Station[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await adminUpdateStation(
        form.stationId,
        form.status,
        form.availableBikes,
        form.availableEbikes,
        form.freeDocks,
      );
      onSave(updated);
      toast.success("Station updated");
      onClose();
    } catch {
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  }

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
      <div className="relative bg-card rounded-2xl border border-border p-6 w-full max-w-lg animate-scaleIn max-h-[90vh] overflow-y-auto">
        <h3 className="font-display text-lg font-bold mb-4">Edit Station</h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="edit-name"
              >
                Name
              </label>
              <input
                id="edit-name"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="edit-area"
              >
                Area
              </label>
              <input
                id="edit-area"
                value={form.area}
                onChange={(e) => update("area", e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              className="text-xs font-medium text-muted-foreground block mb-1"
              htmlFor="edit-address"
            >
              Address
            </label>
            <input
              id="edit-address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              className="text-xs font-medium text-muted-foreground block mb-1"
              htmlFor="edit-status"
            >
              Status
            </label>
            <select
              id="edit-status"
              value={form.status}
              onChange={(e) =>
                update("status", e.target.value as StationStatus)
              }
              className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(["availableBikes", "availableEbikes", "freeDocks"] as const).map(
              (field) => (
                <div key={field}>
                  <label
                    className="text-xs font-medium text-muted-foreground block mb-1"
                    htmlFor={`edit-${field}`}
                  >
                    {field === "availableBikes"
                      ? "Bikes"
                      : field === "availableEbikes"
                        ? "E-Bikes"
                        : "Free Docks"}
                  </label>
                  <input
                    id={`edit-${field}`}
                    type="number"
                    min={0}
                    value={form[field]}
                    onChange={(e) => update(field, Number(e.target.value))}
                    className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              ),
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="edit-24x7"
              type="checkbox"
              checked={form.isOpen24x7}
              onChange={(e) => update("isOpen24x7", e.target.checked)}
              className="accent-primary"
            />
            <label htmlFor="edit-24x7" className="text-sm text-foreground">
              Open 24×7
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-smooth"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth disabled:opacity-50"
            >
              {loading ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}

function AddModal({
  onClose,
  onAdd,
}: { onClose: () => void; onAdd: (s: Station) => void }) {
  const defaultStation: Station = {
    stationId: `st-${Date.now()}`,
    name: "",
    area: "",
    city: "chandigarh",
    lat: 30.7333,
    lng: 76.7794,
    totalDocks: 20,
    availableBikes: 10,
    availableEbikes: 3,
    freeDocks: 7,
    isOpen24x7: false,
    status: "active",
    address: "",
    lastUpdated: Date.now(),
  };
  const [form, setForm] = useState<Station>(defaultStation);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof Station>(key: K, val: Station[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.area) {
      toast.error("Name and area are required");
      return;
    }
    setLoading(true);
    try {
      const added = await createStation({ ...form, lastUpdated: Date.now() });
      onAdd(added);
      toast.success("Station created");
      onClose();
    } catch {
      toast.error("Failed to create station");
    } finally {
      setLoading(false);
    }
  }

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
      <div className="relative bg-card rounded-2xl border border-border p-6 w-full max-w-lg animate-scaleIn max-h-[90vh] overflow-y-auto">
        <h3 className="font-display text-lg font-bold mb-4">Add New Station</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="add-id"
              >
                Station ID
              </label>
              <input
                id="add-id"
                value={form.stationId}
                onChange={(e) => update("stationId", e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
                placeholder="e.g. ch15"
              />
            </div>
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="add-city"
              >
                City
              </label>
              <select
                id="add-city"
                value={form.city}
                onChange={(e) => update("city", e.target.value as City)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
              >
                <option value="chandigarh">Chandigarh</option>
                <option value="panchkula">Panchkula</option>
                <option value="mohali">Mohali</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="add-name"
              >
                Name *
              </label>
              <input
                id="add-name"
                required
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
                placeholder="Sector 17 Plaza"
              />
            </div>
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="add-area"
              >
                Area *
              </label>
              <input
                id="add-area"
                required
                value={form.area}
                onChange={(e) => update("area", e.target.value)}
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
                placeholder="Sector 17"
              />
            </div>
          </div>

          <div>
            <label
              className="text-xs font-medium text-muted-foreground block mb-1"
              htmlFor="add-address"
            >
              Address
            </label>
            <input
              id="add-address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
              placeholder="Full address"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="add-bikes"
              >
                Bikes
              </label>
              <input
                id="add-bikes"
                type="number"
                min={0}
                value={form.availableBikes}
                onChange={(e) =>
                  update("availableBikes", Number(e.target.value))
                }
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="add-ebikes"
              >
                E-Bikes
              </label>
              <input
                id="add-ebikes"
                type="number"
                min={0}
                value={form.availableEbikes}
                onChange={(e) =>
                  update("availableEbikes", Number(e.target.value))
                }
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                htmlFor="add-docks"
              >
                Total Docks
              </label>
              <input
                id="add-docks"
                type="number"
                min={1}
                value={form.totalDocks}
                onChange={(e) => update("totalDocks", Number(e.target.value))}
                className="w-full bg-input border border-border rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="add-24x7"
              type="checkbox"
              checked={form.isOpen24x7}
              onChange={(e) => update("isOpen24x7", e.target.checked)}
              className="accent-primary"
            />
            <label htmlFor="add-24x7" className="text-sm text-foreground">
              Open 24×7
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-smooth"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth disabled:opacity-50"
            >
              {loading ? "Creating…" : "Create Station"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}

function DeleteDialog({
  station,
  onClose,
  onDelete,
}: {
  station: Station;
  onClose: () => void;
  onDelete: () => void;
}) {
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    try {
      await deleteStation(station.stationId);
      onDelete();
      toast.success("Station deleted");
      onClose();
    } catch {
      toast.error("Delete failed");
    } finally {
      setLoading(false);
    }
  }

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
        <h3 className="font-display text-lg font-bold mb-2">Delete Station?</h3>
        <p className="text-sm text-muted-foreground mb-5">
          <span className="font-semibold text-foreground">{station.name}</span>{" "}
          will be permanently removed. This cannot be undone.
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
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-sm font-semibold hover:opacity-90 transition-smooth disabled:opacity-50"
          >
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

interface StationManagerProps {
  initialAddOpen?: boolean;
}

export function StationManager({
  initialAddOpen = false,
}: StationManagerProps) {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState<City | "all">("all");
  const [editTarget, setEditTarget] = useState<Station | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Station | null>(null);
  const [showAdd, setShowAdd] = useState(initialAddOpen);

  useEffect(() => {
    getStations()
      .then(setStations)
      .catch(() => toast.error("Failed to load stations"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = stations.filter((s) => {
    const matchCity = cityFilter === "all" || s.city === cityFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.area.toLowerCase().includes(q);
    return matchCity && matchSearch;
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search stations…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-ocid="station-search"
            className="w-full pl-9 pr-3 py-2 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value as City | "all")}
          data-ocid="station-city-filter"
          className="bg-card border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c === "all"
                ? "All Cities"
                : c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          data-ocid="add-station-btn"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Add Station
        </button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {(["a", "b", "c", "d", "e"] as const).map((k) => (
              <div key={k} className="h-12 skeleton rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    ID
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Name
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    City
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Bikes
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">
                    E-Bikes
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Docks
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Status
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">
                    24/7
                  </th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr
                    key={s.stationId}
                    className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                    data-ocid={`station-row-${s.stationId}`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {s.stationId}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground min-w-[140px]">
                      <div className="truncate max-w-[160px]">{s.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {s.area}
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-muted-foreground">
                      {s.city}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {s.availableBikes}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {s.availableEbikes}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {s.freeDocks}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${statusColors[s.status]}`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {s.isOpen24x7 ? (
                        <span className="text-primary text-xs font-bold">
                          ✓
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditTarget(s)}
                          data-ocid={`edit-station-${s.stationId}`}
                          className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                          aria-label="Edit station"
                        >
                          <Edit className="w-4 h-4 text-primary" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          data-ocid={`delete-station-${s.stationId}`}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                          aria-label="Delete station"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="text-center py-12 text-muted-foreground text-sm"
                    >
                      <RefreshCw className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      No stations found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editTarget && (
        <EditModal
          station={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={(updated) =>
            setStations((prev) =>
              prev.map((s) =>
                s.stationId === updated.stationId ? updated : s,
              ),
            )
          }
        />
      )}

      {deleteTarget && (
        <DeleteDialog
          station={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDelete={() =>
            setStations((prev) =>
              prev.filter((s) => s.stationId !== deleteTarget.stationId),
            )
          }
        />
      )}

      {showAdd && (
        <AddModal
          onClose={() => setShowAdd(false)}
          onAdd={(s) => setStations((prev) => [...prev, s])}
        />
      )}
    </div>
  );
}
