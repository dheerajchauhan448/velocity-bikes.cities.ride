import BookingTypes "../types/booking";
import UserTypes "../types/user";
import Common "../types/common";
import RideLib "../lib/ride";
import EmailClient "mo:caffeineai-email/emailClient";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Int "mo:core/Int";

mixin (
  rides : Map.Map<Text, BookingTypes.Ride>,
  bookings : Map.Map<Text, BookingTypes.Booking>,
  users : Map.Map<Principal, UserTypes.UserProfile>,
) {
  public shared ({ caller }) func start_ride(bookingId : Text) : async Common.Result<BookingTypes.Ride, Text> {
    if (caller.isAnonymous()) {
      return #err("Anonymous callers are not allowed");
    };
    let id = Int.abs(Time.now());
    RideLib.start(rides, bookings, caller, bookingId, id);
  };

  public shared ({ caller }) func update_ride(
    rideId : Text,
    lat : Float,
    lng : Float,
  ) : async Common.Result<BookingTypes.Ride, Text> {
    RideLib.update(rides, caller, rideId, lat, lng);
  };

  public shared ({ caller }) func pause_ride(rideId : Text) : async Common.Result<BookingTypes.Ride, Text> {
    RideLib.pause(rides, caller, rideId);
  };

  public shared ({ caller }) func resume_ride(rideId : Text) : async Common.Result<BookingTypes.Ride, Text> {
    RideLib.resume(rides, caller, rideId);
  };

  public shared ({ caller }) func end_ride(rideId : Text) : async Common.Result<BookingTypes.Booking, Text> {
    let result = RideLib.end(rides, bookings, users, caller, rideId);
    // Send ride summary email if successful
    switch (result) {
      case (#ok(booking)) {
        switch (users.get(caller)) {
          case (?user) {
            let distance = switch (booking.distanceCovered) {
              case (?d) { d.toText() };
              case null { "0" };
            };
            let calories = switch (booking.caloriesBurned) {
              case (?c) { c.toText() };
              case null { "0" };
            };
            let co2 = switch (booking.co2Saved) {
              case (?c) { c.toText() };
              case null { "0" };
            };
            let fare = switch (booking.actualFare) {
              case (?f) { f.toText() };
              case null { "0" };
            };
            let subject = "Ride Summary — " # booking.bookingId;
            let body = "<h2>Ride Complete! 🎉</h2>"
              # "<p>Hello " # user.fullName # ", great ride!</p>"
              # "<ul>"
              # "<li><strong>Distance:</strong> " # distance # " km</li>"
              # "<li><strong>Calories Burned:</strong> " # calories # " kcal</li>"
              # "<li><strong>CO₂ Saved:</strong> " # co2 # " kg</li>"
              # "<li><strong>Fare Charged:</strong> ₹" # fare # "</li>"
              # "</ul>"
              # "<p>Thank you for riding green! 🌱</p>";
            let _ = await EmailClient.sendServiceEmail("no-reply", [user.email], subject, body);
          };
          case null {};
        };
      };
      case (#err(_)) {};
    };
    result;
  };

  public shared query ({ caller }) func get_active_ride() : async ?BookingTypes.Ride {
    RideLib.getActive(rides, caller);
  };

  public shared query ({ caller }) func get_user_rides() : async [BookingTypes.Booking] {
    RideLib.getUserRides(rides, bookings, caller);
  };
};
