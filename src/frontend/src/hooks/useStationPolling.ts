import { getStations } from "@/api/bikeApi";
import { useAppStore } from "@/store/appStore";
import type { City, Station } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const POLL_INTERVAL = 15_000;

export function useStationPolling(city?: City) {
  const updateStations = useAppStore((s) => s.updateStations);
  const lastUpdated = useAppStore((s) => s.lastUpdated);
  const [secondsAgo, setSecondsAgo] = useState(0);

  const query = useQuery<Station[]>({
    queryKey: ["stations", city ?? "all"],
    queryFn: () => getStations(city),
    refetchInterval: POLL_INTERVAL,
    staleTime: POLL_INTERVAL,
  });

  useEffect(() => {
    if (query.data) {
      updateStations(query.data);
    }
  }, [query.data, updateStations]);

  useEffect(() => {
    if (!lastUpdated) return;
    setSecondsAgo(0);
    const timer = setInterval(() => {
      setSecondsAgo(Math.floor((Date.now() - lastUpdated) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [lastUpdated]);

  return {
    stations: query.data ?? [],
    lastUpdated,
    secondsAgo,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
