import BookingTypes "../types/booking";
import StationTypes "../types/station";
import UserTypes "../types/user";
import Common "../types/common";
import BookingLib "../lib/booking";
import EmailClient "mo:caffeineai-email/emailClient";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Int "mo:core/Int";

mixin (
  bookings : Map.Map<Text, BookingTypes.Booking>,
  stations : Map.Map<Text, StationTypes.Station>,
  users : Map.Map<Principal, UserTypes.UserProfile>,
) {
  public shared ({ caller }) func create_booking(
    stationId : Text,
    bikeType : BookingTypes.BikeType,
    durationMins : Nat,
  ) : async Common.Result<BookingTypes.Booking, Text> {
    if (caller.isAnonymous()) {
      return #err("Anonymous callers are not allowed");
    };
    // Verify station exists
    switch (stations.get(stationId)) {
      case null { return #err("Station not found: " # stationId) };
      case (?_) {};
    };
    let id = Int.abs(Time.now());
    BookingLib.create(bookings, caller, stationId, bikeType, durationMins, id);
  };

  public shared query ({ caller }) func get_user_bookings() : async [BookingTypes.Booking] {
    BookingLib.getUserBookings(bookings, caller);
  };

  public shared ({ caller }) func cancel_booking(bookingId : Text) : async Common.Result<BookingTypes.Booking, Text> {
    BookingLib.cancel(bookings, caller, bookingId);
  };

  public shared ({ caller }) func confirm_payment(
    bookingId : Text,
    stripePaymentId : Text,
  ) : async Common.Result<BookingTypes.Booking, Text> {
    let result = BookingLib.confirmPayment(bookings, caller, bookingId, stripePaymentId);
    // Send confirmation email if successful
    switch (result) {
      case (#ok(booking)) {
        switch (users.get(caller)) {
          case (?user) {
            let stationName = switch (stations.get(booking.stationId)) {
              case (?s) { s.name };
              case null { booking.stationId };
            };
            let bikeTypeText = switch (booking.bikeType) {
              case (#standard) { "Standard" };
              case (#ebike) { "E-Bike" };
              case (#sport) { "Sport" };
            };
            let subject = "Booking Confirmed — " # booking.bookingId;
            let body = "<h2>Your Booking is Confirmed!</h2>"
              # "<p>Hello " # user.fullName # ",</p>"
              # "<p>Your bike booking has been confirmed.</p>"
              # "<ul>"
              # "<li><strong>Booking ID:</strong> " # booking.bookingId # "</li>"
              # "<li><strong>Station:</strong> " # stationName # "</li>"
              # "<li><strong>Bike Type:</strong> " # bikeTypeText # "</li>"
              # "<li><strong>Estimated Duration:</strong> " # booking.estimatedDuration.toText() # " mins</li>"
              # "<li><strong>Estimated Fare:</strong> ₹" # booking.estimatedFare.toText() # "</li>"
              # "</ul>"
              # "<p>Happy riding! 🚴</p>";
            let _ = await EmailClient.sendServiceEmail("no-reply", [user.email], subject, body);
          };
          case null {};
        };
      };
      case (#err(_)) {};
    };
    result;
  };
};
