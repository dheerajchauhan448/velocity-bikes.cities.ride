import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Result_2 = {
    __kind__: "ok";
    ok: UserProfile;
} | {
    __kind__: "err";
    err: string;
};
export type Result_6 = {
    __kind__: "ok";
    ok: Booking;
} | {
    __kind__: "err";
    err: string;
};
export type Result_5 = {
    __kind__: "ok";
    ok: AdminStats;
} | {
    __kind__: "err";
    err: string;
};
export type Result_1 = {
    __kind__: "ok";
    ok: Ride;
} | {
    __kind__: "err";
    err: string;
};
export type CityId = string;
export type Result_4 = {
    __kind__: "ok";
    ok: Array<Booking>;
} | {
    __kind__: "err";
    err: string;
};
export interface Ride {
    startTime: bigint;
    status: RideStatus;
    pausedAt?: bigint;
    bookingId: string;
    userId: Principal;
    rideId: string;
    lastUpdated: bigint;
    totalPausedSeconds: bigint;
    currentLat?: number;
    currentLng?: number;
}
export type Result_3 = {
    __kind__: "ok";
    ok: Array<UserProfile>;
} | {
    __kind__: "err";
    err: string;
};
export type Result = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: string;
};
export interface AdminStats {
    activeRides: bigint;
    totalRidesToday: bigint;
    totalStations: bigint;
    revenueByCity: Array<[string, bigint]>;
    totalUsers: bigint;
    totalRevenue: bigint;
    dailyRides: Array<[string, bigint]>;
    healthyStations: bigint;
}
export type Result_7 = {
    __kind__: "ok";
    ok: Station;
} | {
    __kind__: "err";
    err: string;
};
export interface Booking {
    startTime?: bigint;
    status: BookingStatus;
    bikeRate: bigint;
    bikeType: BikeType;
    bookingId: string;
    co2Saved?: number;
    endTime?: bigint;
    distanceCovered?: number;
    userId: Principal;
    createdAt: bigint;
    cancellationFee: bigint;
    actualFare?: bigint;
    stationId: string;
    stripePaymentId?: string;
    estimatedDuration: bigint;
    caloriesBurned?: bigint;
    estimatedFare: bigint;
}
export interface Station {
    lat: number;
    lng: number;
    status: StationStatus;
    area: string;
    city: CityId;
    name: string;
    isOpen24x7: boolean;
    lastUpdated: bigint;
    availableEbikes: bigint;
    stationId: string;
    address: string;
    freeDocks: bigint;
    availableBikes: bigint;
    totalDocks: bigint;
}
export interface UserProfile {
    co2Saved: number;
    userId: Principal;
    createdAt: bigint;
    greenScore: bigint;
    fullName: string;
    totalPaid: bigint;
    email: string;
    totalDistance: number;
    isSuspended: boolean;
    isAdmin: boolean;
    phone: string;
    caloriesBurned: bigint;
    totalRides: bigint;
}
export enum BikeType {
    ebike = "ebike",
    sport = "sport",
    standard = "standard"
}
export enum BookingStatus {
    active = "active",
    cancelled = "cancelled",
    completed = "completed",
    pendingPayment = "pendingPayment"
}
export enum RideStatus {
    active = "active",
    completed = "completed",
    paused = "paused"
}
export enum StationStatus {
    active = "active",
    maintenance = "maintenance",
    offline = "offline"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    admin_update_station(stationId: string, status: StationStatus, availableBikes: bigint, availableEbikes: bigint, freeDocks: bigint): Promise<Result_7>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancel_booking(bookingId: string): Promise<Result_6>;
    confirm_payment(bookingId: string, stripePaymentId: string): Promise<Result_6>;
    create_booking(stationId: string, bikeType: BikeType, durationMins: bigint): Promise<Result_6>;
    create_station(station: Station): Promise<Result_7>;
    delete_station(stationId: string): Promise<Result>;
    end_ride(rideId: string): Promise<Result_6>;
    getCallerUserRole(): Promise<UserRole>;
    get_active_ride(): Promise<Ride | null>;
    get_admin_stats(): Promise<Result_5>;
    get_all_bookings(): Promise<Result_4>;
    get_all_users(): Promise<Result_3>;
    get_or_create_profile(fullName: string, email: string, phone: string): Promise<Result_2>;
    get_profile(): Promise<UserProfile | null>;
    get_station(stationId: string): Promise<Station | null>;
    get_stations(): Promise<Array<Station>>;
    get_stations_by_city(city: CityId): Promise<Array<Station>>;
    get_user_bookings(): Promise<Array<Booking>>;
    get_user_rides(): Promise<Array<Booking>>;
    isCallerAdmin(): Promise<boolean>;
    pause_ride(rideId: string): Promise<Result_1>;
    rebalance_bikes(fromStation: string, toStation: string, count: bigint): Promise<Result>;
    resume_ride(rideId: string): Promise<Result_1>;
    start_ride(bookingId: string): Promise<Result_1>;
    suspend_user(userId: Principal): Promise<Result>;
    update_profile(fullName: string, email: string, phone: string): Promise<Result_2>;
    update_ride(rideId: string, lat: number, lng: number): Promise<Result_1>;
    update_station_counts(stationId: string, availableBikes: bigint, availableEbikes: bigint, freeDocks: bigint): Promise<Result>;
}
