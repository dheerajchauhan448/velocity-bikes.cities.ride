import BookingTypes "../types/booking";
import Common "../types/common";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

module {
  public type Booking = BookingTypes.Booking;
  public type BikeType = BookingTypes.BikeType;
  public type Result<T, E> = Common.Result<T, E>;

  func bikeRate(bikeType : BikeType) : Nat {
    switch (bikeType) {
      case (#standard) { 20 };
      case (#ebike) { 40 };
      case (#sport) { 30 };
    };
  };

  func ceilDiv(a : Nat, b : Nat) : Nat {
    if (b == 0) { 0 } else { (a + b - 1) / b };
  };

  public func create(
    bookings : Map.Map<Text, Booking>,
    caller : Principal,
    stationId : Text,
    bikeType : BikeType,
    durationMins : Nat,
    idCounter : Nat,
  ) : Result<Booking, Text> {
    if (caller.isAnonymous()) {
      return #err("Anonymous callers are not allowed");
    };
    let rate = bikeRate(bikeType);
    let estimatedFare = ceilDiv(durationMins, 30) * rate;
    let bookingId = "bk" # idCounter.toText();
    let booking : Booking = {
      bookingId;
      userId = caller;
      stationId;
      bikeType;
      bikeRate = rate;
      estimatedDuration = durationMins;
      estimatedFare;
      actualFare = null;
      status = #pendingPayment;
      stripePaymentId = null;
      cancellationFee = 0;
      startTime = null;
      endTime = null;
      distanceCovered = null;
      caloriesBurned = null;
      co2Saved = null;
      createdAt = Time.now();
    };
    bookings.add(bookingId, booking);
    #ok(booking);
  };

  public func getUserBookings(bookings : Map.Map<Text, Booking>, caller : Principal) : [Booking] {
    let buf = List.empty<Booking>();
    for ((_, b) in bookings.entries()) {
      if (b.userId == caller) {
        buf.add(b);
      };
    };
    buf.toArray();
  };

  public func cancel(
    bookings : Map.Map<Text, Booking>,
    caller : Principal,
    bookingId : Text,
  ) : Result<Booking, Text> {
    switch (bookings.get(bookingId)) {
      case null { #err("Booking not found: " # bookingId) };
      case (?b) {
        if (b.userId != caller) {
          return #err("Unauthorized: not your booking");
        };
        switch (b.status) {
          case (#cancelled) { return #err("Booking already cancelled") };
          case (#completed) { return #err("Cannot cancel completed booking") };
          case _ {};
        };
        let now = Time.now();
        // Calculate cancellation fee
        let fee : Nat = switch (b.status, b.startTime) {
          case (#pendingPayment, _) { 0 };
          case (#active, ?startTs) {
            // If within 5 minutes of start: flat ₹10 fee
            let elapsedNanos = now - startTs;
            let fiveMinsNanos : Int = 5 * 60 * 1_000_000_000;
            if (elapsedNanos <= fiveMinsNanos) { 10 } else {
              // Charge for time used + ₹10 fee
              let elapsedMins = elapsedNanos / 60_000_000_000;
              let elapsedNat : Nat = if (elapsedMins > 0) { elapsedMins.toNat() } else { 0 };
              ceilDiv(elapsedNat, 30) * b.bikeRate + 10;
            };
          };
          case (#active, null) { 10 };
          case _ { 0 };
        };
        let updated : Booking = {
          b with
          status = #cancelled;
          cancellationFee = fee;
          endTime = ?now;
        };
        bookings.add(bookingId, updated);
        #ok(updated);
      };
    };
  };

  public func confirmPayment(
    bookings : Map.Map<Text, Booking>,
    caller : Principal,
    bookingId : Text,
    stripePaymentId : Text,
  ) : Result<Booking, Text> {
    switch (bookings.get(bookingId)) {
      case null { #err("Booking not found: " # bookingId) };
      case (?b) {
        if (b.userId != caller) {
          return #err("Unauthorized: not your booking");
        };
        if (b.status != #pendingPayment) {
          return #err("Booking is not in pending payment state");
        };
        let now = Time.now();
        let updated : Booking = {
          b with
          status = #active;
          stripePaymentId = ?stripePaymentId;
          startTime = ?now;
        };
        bookings.add(bookingId, updated);
        #ok(updated);
      };
    };
  };

  public func getAll(bookings : Map.Map<Text, Booking>) : [Booking] {
    let buf = List.empty<Booking>();
    for ((_, b) in bookings.entries()) {
      buf.add(b);
    };
    buf.toArray();
  };

  public func getById(bookings : Map.Map<Text, Booking>, bookingId : Text) : ?Booking {
    bookings.get(bookingId);
  };
};
