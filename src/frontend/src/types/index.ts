export type City = "chandigarh" | "panchkula" | "mohali";
export type BikeType = "standard" | "ebike" | "sport";
export type StationStatus = "active" | "maintenance" | "offline";
export type BookingStatus =
  | "pendingPayment"
  | "active"
  | "completed"
  | "cancelled";
export type RideStatus = "active" | "paused" | "completed";

export interface Station {
  stationId: string;
  name: string;
  area: string;
  city: City;
  lat: number;
  lng: number;
  totalDocks: number;
  availableBikes: number;
  availableEbikes: number;
  freeDocks: number;
  isOpen24x7: boolean;
  status: StationStatus;
  address: string;
  lastUpdated: number;
}

export interface Booking {
  bookingId: string;
  userId: string;
  stationId: string;
  bikeType: BikeType;
  bikeRate: number;
  estimatedDuration: number;
  estimatedFare: number;
  actualFare?: number;
  status: BookingStatus;
  stripePaymentId?: string;
  cancellationFee: number;
  startTime?: number;
  endTime?: number;
  distanceCovered?: number;
  caloriesBurned?: number;
  co2Saved?: number;
  createdAt: number;
}

export interface Ride {
  rideId: string;
  bookingId: string;
  userId: string;
  status: RideStatus;
  startTime: number;
  pausedAt?: number;
  totalPausedSeconds: number;
  currentLat?: number;
  currentLng?: number;
  lastUpdated: number;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  totalRides: number;
  totalDistance: number;
  totalPaid: number;
  co2Saved: number;
  caloriesBurned: number;
  greenScore: number;
  isAdmin: boolean;
  isSuspended: boolean;
  createdAt: number;
}

export interface AdminStats {
  totalRidesToday: number;
  totalRevenue: number;
  activeRides: number;
  totalStations: number;
  healthyStations: number;
  totalUsers: number;
  revenueByCity: [string, number][];
  dailyRides: [string, number][];
}
