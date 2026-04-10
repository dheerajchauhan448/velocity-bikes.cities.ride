import Common "common";

module {
  public type BikeType = {
    #standard;
    #ebike;
    #sport;
  };

  public type BookingStatus = {
    #pendingPayment;
    #active;
    #completed;
    #cancelled;
  };

  public type RideStatus = {
    #active;
    #paused;
    #completed;
  };

  public type Booking = {
    bookingId : Text;
    userId : Principal;
    stationId : Text;
    bikeType : BikeType;
    bikeRate : Nat;
    estimatedDuration : Nat;
    estimatedFare : Nat;
    actualFare : ?Nat;
    status : BookingStatus;
    stripePaymentId : ?Text;
    cancellationFee : Nat;
    startTime : ?Int;
    endTime : ?Int;
    distanceCovered : ?Float;
    caloriesBurned : ?Nat;
    co2Saved : ?Float;
    createdAt : Int;
  };

  public type Ride = {
    rideId : Text;
    bookingId : Text;
    userId : Principal;
    status : RideStatus;
    startTime : Int;
    pausedAt : ?Int;
    totalPausedSeconds : Nat;
    currentLat : ?Float;
    currentLng : ?Float;
    lastUpdated : Int;
  };
};
