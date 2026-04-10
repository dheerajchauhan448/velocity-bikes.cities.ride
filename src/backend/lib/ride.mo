import BookingTypes "../types/booking";
import UserTypes "../types/user";
import Common "../types/common";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Float "mo:core/Float";
import Int "mo:core/Int";
import UserLib "user";

module {
  public type Ride = BookingTypes.Ride;
  public type Booking = BookingTypes.Booking;
  public type Result<T, E> = Common.Result<T, E>;

  func ceilDiv(a : Nat, b : Nat) : Nat {
    if (b == 0) { 0 } else { (a + b - 1) / b };
  };

  public func start(
    rides : Map.Map<Text, Ride>,
    bookings : Map.Map<Text, Booking>,
    caller : Principal,
    bookingId : Text,
    idCounter : Nat,
  ) : Result<Ride, Text> {
    if (caller.isAnonymous()) {
      return #err("Anonymous callers are not allowed");
    };
    switch (bookings.get(bookingId)) {
      case null { #err("Booking not found: " # bookingId) };
      case (?b) {
        if (b.userId != caller) {
          return #err("Unauthorized: not your booking");
        };
        if (b.status != #active) {
          return #err("Booking must be in active (payment confirmed) state to start ride");
        };
        let rideId = "rd" # idCounter.toText();
        let now = Time.now();
        let ride : Ride = {
          rideId;
          bookingId;
          userId = caller;
          status = #active;
          startTime = now;
          pausedAt = null;
          totalPausedSeconds = 0;
          currentLat = null;
          currentLng = null;
          lastUpdated = now;
        };
        rides.add(rideId, ride);
        #ok(ride);
      };
    };
  };

  public func update(
    rides : Map.Map<Text, Ride>,
    caller : Principal,
    rideId : Text,
    lat : Float,
    lng : Float,
  ) : Result<Ride, Text> {
    switch (rides.get(rideId)) {
      case null { #err("Ride not found: " # rideId) };
      case (?r) {
        if (r.userId != caller) {
          return #err("Unauthorized: not your ride");
        };
        if (r.status == #completed) {
          return #err("Ride already completed");
        };
        let updated : Ride = {
          r with
          currentLat = ?lat;
          currentLng = ?lng;
          lastUpdated = Time.now();
        };
        rides.add(rideId, updated);
        #ok(updated);
      };
    };
  };

  public func pause(
    rides : Map.Map<Text, Ride>,
    caller : Principal,
    rideId : Text,
  ) : Result<Ride, Text> {
    switch (rides.get(rideId)) {
      case null { #err("Ride not found: " # rideId) };
      case (?r) {
        if (r.userId != caller) {
          return #err("Unauthorized: not your ride");
        };
        if (r.status != #active) {
          return #err("Ride is not active");
        };
        let updated : Ride = {
          r with
          status = #paused;
          pausedAt = ?Time.now();
          lastUpdated = Time.now();
        };
        rides.add(rideId, updated);
        #ok(updated);
      };
    };
  };

  public func resume(
    rides : Map.Map<Text, Ride>,
    caller : Principal,
    rideId : Text,
  ) : Result<Ride, Text> {
    switch (rides.get(rideId)) {
      case null { #err("Ride not found: " # rideId) };
      case (?r) {
        if (r.userId != caller) {
          return #err("Unauthorized: not your ride");
        };
        if (r.status != #paused) {
          return #err("Ride is not paused");
        };
        let now = Time.now();
        let additionalPausedSeconds : Nat = switch (r.pausedAt) {
          case null { 0 };
          case (?pausedAt) {
            let pausedNanos = now - pausedAt;
            if (pausedNanos > 0) { (pausedNanos / 1_000_000_000).toNat() } else { 0 };
          };
        };
        let updated : Ride = {
          r with
          status = #active;
          pausedAt = null;
          totalPausedSeconds = r.totalPausedSeconds + additionalPausedSeconds;
          lastUpdated = now;
        };
        rides.add(rideId, updated);
        #ok(updated);
      };
    };
  };

  public func end(
    rides : Map.Map<Text, Ride>,
    bookings : Map.Map<Text, Booking>,
    users : Map.Map<Principal, UserTypes.UserProfile>,
    caller : Principal,
    rideId : Text,
  ) : Result<Booking, Text> {
    switch (rides.get(rideId)) {
      case null { #err("Ride not found: " # rideId) };
      case (?r) {
        if (r.userId != caller) {
          return #err("Unauthorized: not your ride");
        };
        if (r.status == #completed) {
          return #err("Ride already completed");
        };
        let now = Time.now();
        // Account for any ongoing pause
        let additionalPaused : Nat = switch (r.pausedAt) {
          case null { 0 };
          case (?pausedAt) {
            let pausedNanos = now - pausedAt;
            if (pausedNanos > 0) { (pausedNanos / 1_000_000_000).toNat() } else { 0 };
          };
        };
        let totalPaused = r.totalPausedSeconds + additionalPaused;
        let elapsedNanos = now - r.startTime;
        let totalElapsedSeconds : Nat = if (elapsedNanos > 0) {
          (elapsedNanos / 1_000_000_000).toNat();
        } else { 0 };
        let activeSeconds : Nat = if (totalElapsedSeconds > totalPaused) {
          totalElapsedSeconds - totalPaused;
        } else { 0 };

        // Mark ride as completed
        let completedRide : Ride = {
          r with
          status = #completed;
          pausedAt = null;
          totalPausedSeconds = totalPaused;
          lastUpdated = now;
        };
        rides.add(rideId, completedRide);

        // Calculate fare and stats based on elapsed active time
        switch (bookings.get(r.bookingId)) {
          case null { #err("Booking not found for ride: " # r.bookingId) };
          case (?b) {
            let activeMins : Nat = ceilDiv(activeSeconds, 60);
            let actualFare = ceilDiv(activeMins, 30) * b.bikeRate;
            // Average speed ~15 km/h for standard calculation
            let distanceKm : Float = activeSeconds.toFloat() * 15.0 / 3600.0;
            let calories : Nat = activeMins * 9;
            let co2Saved : Float = distanceKm * 0.21;

            let updated : Booking = {
              b with
              status = #completed;
              actualFare = ?actualFare;
              endTime = ?now;
              distanceCovered = ?distanceKm;
              caloriesBurned = ?calories;
              co2Saved = ?co2Saved;
            };
            bookings.add(r.bookingId, updated);

            // Update user stats
            UserLib.addRideStats(users, caller, actualFare, distanceKm, calories, co2Saved);

            #ok(updated);
          };
        };
      };
    };
  };

  public func getActive(rides : Map.Map<Text, Ride>, caller : Principal) : ?Ride {
    for ((_, r) in rides.entries()) {
      if (r.userId == caller and (r.status == #active or r.status == #paused)) {
        return ?r;
      };
    };
    null;
  };

  public func getUserRides(
    rides : Map.Map<Text, Ride>,
    bookings : Map.Map<Text, Booking>,
    caller : Principal,
  ) : [Booking] {
    let buf = List.empty<Booking>();
    for ((_, r) in rides.entries()) {
      if (r.userId == caller and r.status == #completed) {
        switch (bookings.get(r.bookingId)) {
          case (?b) { buf.add(b) };
          case null {};
        };
      };
    };
    buf.toArray();
  };
};
