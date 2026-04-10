import AdminTypes "../types/admin";
import UserTypes "../types/user";
import BookingTypes "../types/booking";
import StationTypes "../types/station";
import Common "../types/common";
import AdminLib "../lib/admin";
import UserLib "../lib/user";
import BookingLib "../lib/booking";
import AccessControl "mo:caffeineai-authorization/access-control";
import Map "mo:core/Map";
import Principal "mo:core/Principal";

mixin (
  users : Map.Map<Principal, UserTypes.UserProfile>,
  bookings : Map.Map<Text, BookingTypes.Booking>,
  rides : Map.Map<Text, BookingTypes.Ride>,
  stations : Map.Map<Text, StationTypes.Station>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Safe admin check that does not trap for unregistered users
  func checkAdmin(caller : Principal) : Bool {
    switch (accessControlState.userRoles.get(caller)) {
      case (?#admin) { true };
      case _ { false };
    };
  };

  public shared ({ caller }) func get_admin_stats() : async Common.Result<AdminTypes.AdminStats, Text> {
    if (not checkAdmin(caller)) {
      return #err("Unauthorized: Admin only");
    };
    #ok(AdminLib.getStats(bookings, rides, users, stations));
  };

  public shared ({ caller }) func get_all_users() : async Common.Result<[UserTypes.UserProfile], Text> {
    if (not checkAdmin(caller)) {
      return #err("Unauthorized: Admin only");
    };
    #ok(UserLib.getAll(users));
  };

  public shared ({ caller }) func suspend_user(userId : Principal) : async Common.Result<(), Text> {
    if (not checkAdmin(caller)) {
      return #err("Unauthorized: Admin only");
    };
    UserLib.suspend(users, userId);
  };

  public shared ({ caller }) func get_all_bookings() : async Common.Result<[BookingTypes.Booking], Text> {
    if (not checkAdmin(caller)) {
      return #err("Unauthorized: Admin only");
    };
    #ok(BookingLib.getAll(bookings));
  };
};
