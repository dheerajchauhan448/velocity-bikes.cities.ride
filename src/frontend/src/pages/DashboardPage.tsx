import { getProfile } from "@/api/bikeApi";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/store/appStore";
import { useEffect, useState } from "react";

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar skeleton */}
      <aside className="hidden lg:flex flex-col w-60 bg-card border-r border-border p-4 gap-4">
        <div className="flex items-center gap-2 pb-4 border-b border-border">
          <Skeleton className="w-8 h-8 rounded-lg" />
          <Skeleton className="h-5 w-24 rounded" />
        </div>
        <div className="flex items-center gap-3 pb-4 border-b border-border">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28 rounded" />
            <Skeleton className="h-3 w-36 rounded" />
          </div>
        </div>
        <div className="space-y-1.5 flex-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-10 w-full rounded-xl" />
      </aside>

      {/* Content skeleton */}
      <div className="flex-1 p-8 space-y-6">
        <Skeleton className="h-8 w-64 rounded" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Skeleton className="lg:col-span-3 h-64 rounded-2xl" />
          <Skeleton className="lg:col-span-2 h-64 rounded-2xl" />
        </div>
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { setUser, isAuthenticated } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    getProfile()
      .then((profile) => {
        if (profile) setUser(profile);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuthenticated, setUser]);

  if (loading) return <DashboardSkeleton />;

  return <Dashboard />;
}
