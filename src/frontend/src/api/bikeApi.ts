import { createActor } from "@/backend";
import type { Station as BackendStation } from "@/backend";
import type {
  AdminStats,
  BikeType,
  Booking,
  BookingStatus,
  City,
  Ride,
  RideStatus,
  Station,
  StationStatus,
  UserProfile,
} from "@/types";
import { createActorWithConfig } from "@caffeineai/core-infrastructure";
import type { Principal } from "@icp-sdk/core/principal";

// Helper: create actor instance
async function getActor() {
  return createActorWithConfig(createActor);
}

// Type converters: bigint → number, Principal → string, etc.
function mapStation(s: BackendStation): Station {
  return {
    stationId: s.stationId,
    name: s.name,
    area: s.area,
    city: s.city as City,
    lat: s.lat,
    lng: s.lng,
    totalDocks: Number(s.totalDocks),
    availableBikes: Number(s.availableBikes),
    availableEbikes: Number(s.availableEbikes),
    freeDocks: Number(s.freeDocks),
    isOpen24x7: s.isOpen24x7,
    status: s.status as unknown as StationStatus,
    address: s.address,
    lastUpdated: Number(s.lastUpdated),
  };
}

function mapBooking(b: import("@/backend").Booking): Booking {
  return {
    bookingId: b.bookingId,
    userId: (b.userId as Principal).toString(),
    stationId: b.stationId,
    bikeType: b.bikeType as unknown as BikeType,
    bikeRate: Number(b.bikeRate),
    estimatedDuration: Number(b.estimatedDuration),
    estimatedFare: Number(b.estimatedFare),
    actualFare: b.actualFare != null ? Number(b.actualFare) : undefined,
    status: b.status as unknown as BookingStatus,
    stripePaymentId: b.stripePaymentId ?? undefined,
    cancellationFee: Number(b.cancellationFee),
    startTime: b.startTime != null ? Number(b.startTime) : undefined,
    endTime: b.endTime != null ? Number(b.endTime) : undefined,
    distanceCovered: b.distanceCovered ?? undefined,
    caloriesBurned:
      b.caloriesBurned != null ? Number(b.caloriesBurned) : undefined,
    co2Saved: b.co2Saved ?? undefined,
    createdAt: Number(b.createdAt),
  };
}

function mapRide(r: import("@/backend").Ride): Ride {
  return {
    rideId: r.rideId,
    bookingId: r.bookingId,
    userId: (r.userId as Principal).toString(),
    status: r.status as unknown as RideStatus,
    startTime: Number(r.startTime),
    pausedAt: r.pausedAt != null ? Number(r.pausedAt) : undefined,
    totalPausedSeconds: Number(r.totalPausedSeconds),
    currentLat: r.currentLat ?? undefined,
    currentLng: r.currentLng ?? undefined,
    lastUpdated: Number(r.lastUpdated),
  };
}

function mapUserProfile(u: import("@/backend").UserProfile): UserProfile {
  return {
    userId: (u.userId as Principal).toString(),
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    totalRides: Number(u.totalRides),
    totalDistance: u.totalDistance,
    totalPaid: Number(u.totalPaid),
    co2Saved: u.co2Saved,
    caloriesBurned: Number(u.caloriesBurned),
    greenScore: Number(u.greenScore),
    isAdmin: u.isAdmin,
    isSuspended: u.isSuspended,
    createdAt: Number(u.createdAt),
  };
}

function unwrapResult<T>(
  result: { __kind__: "ok"; ok: T } | { __kind__: "err"; err: string },
): T {
  if (result.__kind__ === "ok") return result.ok;
  throw new Error(result.err);
}

export async function getStations(city?: City): Promise<Station[]> {
  const actor = await getActor();
  const raw = city
    ? await actor.get_stations_by_city(city)
    : await actor.get_stations();
  return raw.map(mapStation);
}

export async function getStation(id: string): Promise<Station | null> {
  const actor = await getActor();
  const raw = await actor.get_station(id);
  return raw ? mapStation(raw) : null;
}

export async function getOrCreateProfile(
  fullName: string,
  email: string,
  phone: string,
): Promise<UserProfile> {
  const actor = await getActor();
  const result = await actor.get_or_create_profile(fullName, email, phone);
  return mapUserProfile(unwrapResult(result));
}

export async function getProfile(): Promise<UserProfile | null> {
  const actor = await getActor();
  const raw = await actor.get_profile();
  return raw ? mapUserProfile(raw) : null;
}

export async function updateProfile(
  fullName: string,
  email: string,
  phone: string,
): Promise<UserProfile> {
  const actor = await getActor();
  const result = await actor.update_profile(fullName, email, phone);
  return mapUserProfile(unwrapResult(result));
}

export async function createBooking(
  stationId: string,
  bikeType: BikeType,
  durationMins: number,
): Promise<Booking> {
  const actor = await getActor();
  const result = await actor.create_booking(
    stationId,
    // enum values match as strings at runtime
    bikeType as unknown as import("@/backend").BikeType,
    BigInt(durationMins),
  );
  return mapBooking(unwrapResult(result));
}

export async function getUserBookings(): Promise<Booking[]> {
  const actor = await getActor();
  const raw = await actor.get_user_bookings();
  return raw.map(mapBooking);
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  const actor = await getActor();
  const result = await actor.cancel_booking(bookingId);
  return mapBooking(unwrapResult(result));
}

export async function confirmPayment(
  bookingId: string,
  stripePaymentId: string,
): Promise<Booking> {
  const actor = await getActor();
  const result = await actor.confirm_payment(bookingId, stripePaymentId);
  return mapBooking(unwrapResult(result));
}

export async function startRide(bookingId: string): Promise<Ride> {
  const actor = await getActor();
  const result = await actor.start_ride(bookingId);
  return mapRide(unwrapResult(result));
}

export async function updateRide(
  rideId: string,
  lat: number,
  lng: number,
): Promise<Ride> {
  const actor = await getActor();
  const result = await actor.update_ride(rideId, lat, lng);
  return mapRide(unwrapResult(result));
}

export async function pauseRide(rideId: string): Promise<Ride> {
  const actor = await getActor();
  const result = await actor.pause_ride(rideId);
  return mapRide(unwrapResult(result));
}

export async function resumeRide(rideId: string): Promise<Ride> {
  const actor = await getActor();
  const result = await actor.resume_ride(rideId);
  return mapRide(unwrapResult(result));
}

export async function endRide(rideId: string): Promise<Booking> {
  const actor = await getActor();
  const result = await actor.end_ride(rideId);
  return mapBooking(unwrapResult(result));
}

export async function getActiveRide(): Promise<Ride | null> {
  const actor = await getActor();
  const raw = await actor.get_active_ride();
  return raw ? mapRide(raw) : null;
}

export async function getUserRides(): Promise<Booking[]> {
  const actor = await getActor();
  const raw = await actor.get_user_rides();
  return raw.map(mapBooking);
}

export async function getAdminStats(): Promise<AdminStats> {
  const actor = await getActor();
  const result = await actor.get_admin_stats();
  const raw = unwrapResult(result);
  return {
    totalRidesToday: Number(raw.totalRidesToday),
    totalRevenue: Number(raw.totalRevenue),
    activeRides: Number(raw.activeRides),
    totalStations: Number(raw.totalStations),
    healthyStations: Number(raw.healthyStations),
    totalUsers: Number(raw.totalUsers),
    revenueByCity: raw.revenueByCity.map(
      ([c, v]) => [c, Number(v)] as [string, number],
    ),
    dailyRides: raw.dailyRides.map(
      ([d, v]) => [d, Number(v)] as [string, number],
    ),
  };
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const actor = await getActor();
  const result = await actor.get_all_users();
  return unwrapResult(result).map(mapUserProfile);
}

export async function suspendUser(userId: string): Promise<void> {
  const actor = await getActor();
  const result = await actor.suspend_user(userId as unknown as Principal);
  unwrapResult(result);
}

export async function getAllBookings(): Promise<Booking[]> {
  const actor = await getActor();
  const result = await actor.get_all_bookings();
  return unwrapResult(result).map(mapBooking);
}

export async function createStation(station: Station): Promise<Station> {
  const actor = await getActor();
  const backendStation: BackendStation = {
    stationId: station.stationId,
    name: station.name,
    area: station.area,
    city: station.city,
    lat: station.lat,
    lng: station.lng,
    totalDocks: BigInt(station.totalDocks),
    availableBikes: BigInt(station.availableBikes),
    availableEbikes: BigInt(station.availableEbikes),
    freeDocks: BigInt(station.freeDocks),
    isOpen24x7: station.isOpen24x7,
    status: station.status as unknown as import("@/backend").StationStatus,
    address: station.address,
    lastUpdated: BigInt(station.lastUpdated),
  };
  const result = await actor.create_station(backendStation);
  return mapStation(unwrapResult(result));
}

export async function adminUpdateStation(
  stationId: string,
  status: StationStatus,
  bikes: number,
  ebikes: number,
  docks: number,
): Promise<Station> {
  const actor = await getActor();
  const result = await actor.admin_update_station(
    stationId,
    status as unknown as import("@/backend").StationStatus,
    BigInt(bikes),
    BigInt(ebikes),
    BigInt(docks),
  );
  return mapStation(unwrapResult(result));
}

export async function deleteStation(stationId: string): Promise<void> {
  const actor = await getActor();
  const result = await actor.delete_station(stationId);
  unwrapResult(result);
}

export async function rebalanceBikes(
  fromStation: string,
  toStation: string,
  count: number,
): Promise<void> {
  const actor = await getActor();
  const result = await actor.rebalance_bikes(
    fromStation,
    toStation,
    BigInt(count),
  );
  unwrapResult(result);
}
