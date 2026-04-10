import type { Booking, City, Ride, Station, UserProfile } from "@/types";
import { create } from "zustand";

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

interface UIState {
  activeCity: City;
  showAuthModal: boolean;
  authTab: "login" | "register";
  showBookingModal: boolean;
  activeBookingTarget: { stationId: string; stationName: string } | null;
}

interface RideState {
  activeRide: Ride | null;
  activeBooking: Booking | null;
  isTrackerVisible: boolean;
}

interface StationsState {
  stations: Station[];
  lastUpdated: number;
}

interface AppActions {
  setUser: (user: UserProfile | null) => void;
  logout: () => void;
  setActiveCity: (city: City) => void;
  openAuthModal: (tab?: "login" | "register") => void;
  closeAuthModal: () => void;
  openBookingModal: (target?: {
    stationId: string;
    stationName: string;
  }) => void;
  closeBookingModal: () => void;
  setActiveRide: (ride: Ride | null, booking?: Booking | null) => void;
  showTracker: () => void;
  hideTracker: () => void;
  updateStations: (stations: Station[]) => void;
}

type AppStore = AuthState & UIState & RideState & StationsState & AppActions;

export const useAppStore = create<AppStore>((set) => ({
  // Auth
  user: null,
  isAuthenticated: false,
  isAdmin: false,

  // UI
  activeCity: "chandigarh",
  showAuthModal: false,
  authTab: "login",
  showBookingModal: false,
  activeBookingTarget: null,

  // Ride
  activeRide: null,
  activeBooking: null,
  isTrackerVisible: false,

  // Stations
  stations: [],
  lastUpdated: 0,

  // Actions
  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
      isAdmin: user?.isAdmin ?? false,
    }),

  logout: () =>
    set({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
      activeRide: null,
      activeBooking: null,
      isTrackerVisible: false,
    }),

  setActiveCity: (city) => set({ activeCity: city }),

  openAuthModal: (tab = "login") => set({ showAuthModal: true, authTab: tab }),

  closeAuthModal: () => set({ showAuthModal: false }),

  openBookingModal: (target) =>
    set({ showBookingModal: true, activeBookingTarget: target ?? null }),

  closeBookingModal: () =>
    set({ showBookingModal: false, activeBookingTarget: null }),

  setActiveRide: (ride, booking) =>
    set({
      activeRide: ride,
      activeBooking: booking ?? null,
      isTrackerVisible: !!ride,
    }),

  showTracker: () => set({ isTrackerVisible: true }),
  hideTracker: () => set({ isTrackerVisible: false }),

  updateStations: (stations) => set({ stations, lastUpdated: Date.now() }),
}));
