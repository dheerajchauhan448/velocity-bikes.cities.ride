import { updateRide } from "@/api/bikeApi";
import { useAppStore } from "@/store/appStore";
import { useCallback, useEffect, useRef, useState } from "react";

export interface RideTrackerState {
  elapsedSeconds: number;
  isPaused: boolean;
  distance: number;
  speed: number;
  fare: number;
  calories: number;
  co2: number;
  formattedTime: string;
  pause: () => void;
  resume: () => void;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

// Base coords for Chandigarh Sector 17 area — tiny movement per tick
const BASE_LAT = 30.7423;
const BASE_LNG = 76.8011;

export function useRideTracker(): RideTrackerState {
  const { activeRide, activeBooking } = useAppStore();
  const bikeRate = activeBooking?.bikeRate ?? 20;

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(15);
  const [distance, setDistance] = useState(0);
  const [fare, setFare] = useState(bikeRate);
  const [calories, setCalories] = useState(0);
  const [co2, setCo2] = useState(0);

  const pausedAtRef = useRef<number | null>(null);
  const totalPausedSecsRef = useRef(0);
  const updateCounterRef = useRef(0);
  const latRef = useRef(BASE_LAT);
  const lngRef = useRef(BASE_LNG);

  const rideId = activeRide?.rideId;

  // Reset when ride changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset on rideId change
  useEffect(() => {
    setElapsedSeconds(0);
    setIsPaused(false);
    setSpeed(15);
    setDistance(0);
    setFare(bikeRate);
    setCalories(0);
    setCo2(0);
    totalPausedSecsRef.current = 0;
    pausedAtRef.current = null;
    updateCounterRef.current = 0;
    latRef.current = BASE_LAT;
    lngRef.current = BASE_LNG;
  }, [rideId, bikeRate]);

  useEffect(() => {
    if (!activeRide) return;

    const interval = setInterval(() => {
      if (isPaused) return;

      setElapsedSeconds((prev) => {
        const next = prev + 1;

        // Realistic speed fluctuation: Gaussian-like noise
        setSpeed((prevSpeed) => {
          const noise = (Math.random() - 0.5) * 4;
          return Math.max(5, Math.min(30, prevSpeed + noise));
        });

        // Derived stats (use functional updates for consistency)
        setSpeed((s) => {
          const newDist = (next * s) / 3600;
          setDistance(newDist);
          setCo2(newDist * 0.21);
          return s;
        });

        setCalories((next / 60) * 9);
        setFare(Math.ceil(next / 1800) * bikeRate);

        // Send position update every 10 seconds
        updateCounterRef.current += 1;
        if (updateCounterRef.current >= 10 && activeRide?.rideId) {
          updateCounterRef.current = 0;
          // Small random movement to simulate real GPS
          latRef.current += (Math.random() - 0.5) * 0.0005;
          lngRef.current += (Math.random() - 0.5) * 0.0005;
          updateRide(activeRide.rideId, latRef.current, lngRef.current).catch(
            () => {
              // silent — network may be unavailable mid-ride
            },
          );
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeRide, isPaused, bikeRate]);

  const pause = useCallback(() => {
    if (!isPaused) {
      setIsPaused(true);
      pausedAtRef.current = Date.now();
    }
  }, [isPaused]);

  const resume = useCallback(() => {
    if (isPaused) {
      if (pausedAtRef.current !== null) {
        const added = Math.floor((Date.now() - pausedAtRef.current) / 1000);
        totalPausedSecsRef.current += added;
        pausedAtRef.current = null;
      }
      setIsPaused(false);
    }
  }, [isPaused]);

  return {
    elapsedSeconds,
    isPaused,
    distance,
    speed,
    fare,
    calories,
    co2,
    formattedTime: formatTime(elapsedSeconds),
    pause,
    resume,
  };
}
