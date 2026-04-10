import Types "../types/user";
import Common "../types/common";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";

module {
  public type UserProfile = Types.UserProfile;
  public type Result<T, E> = Common.Result<T, E>;

  public func getOrCreate(
    users : Map.Map<Principal, UserProfile>,
    caller : Principal,
    fullName : Text,
    email : Text,
    phone : Text,
  ) : Result<UserProfile, Text> {
    if (caller.isAnonymous()) {
      return #err("Anonymous callers are not allowed");
    };
    switch (users.get(caller)) {
      case (?existing) { #ok(existing) };
      case null {
        let profile : UserProfile = {
          userId = caller;
          fullName;
          email;
          phone;
          totalRides = 0;
          totalDistance = 0.0;
          totalPaid = 0;
          co2Saved = 0.0;
          caloriesBurned = 0;
          greenScore = 0;
          isAdmin = false;
          isSuspended = false;
          createdAt = Time.now();
        };
        users.add(caller, profile);
        #ok(profile);
      };
    };
  };

  public func get(users : Map.Map<Principal, UserProfile>, caller : Principal) : ?UserProfile {
    users.get(caller);
  };

  public func update(
    users : Map.Map<Principal, UserProfile>,
    caller : Principal,
    fullName : Text,
    email : Text,
    phone : Text,
  ) : Result<UserProfile, Text> {
    if (caller.isAnonymous()) {
      return #err("Anonymous callers are not allowed");
    };
    if (phone.size() != 10) {
      return #err("Phone must be exactly 10 digits");
    };
    switch (users.get(caller)) {
      case null { #err("Profile not found") };
      case (?existing) {
        let updated : UserProfile = { existing with fullName; email; phone };
        users.add(caller, updated);
        #ok(updated);
      };
    };
  };

  public func getAll(users : Map.Map<Principal, UserProfile>) : [UserProfile] {
    let buf = List.empty<UserProfile>();
    for ((_, u) in users.entries()) {
      buf.add(u);
    };
    buf.toArray();
  };

  public func suspend(users : Map.Map<Principal, UserProfile>, userId : Principal) : Result<(), Text> {
    switch (users.get(userId)) {
      case null { #err("User not found") };
      case (?u) {
        users.add(userId, { u with isSuspended = not u.isSuspended });
        #ok(());
      };
    };
  };

  public func addRideStats(
    users : Map.Map<Principal, UserProfile>,
    userId : Principal,
    fare : Nat,
    distanceKm : Float,
    calories : Nat,
    co2 : Float,
  ) : () {
    switch (users.get(userId)) {
      case null { Runtime.trap("User not found for ride stats: " # userId.toText()) };
      case (?u) {
        let newCo2 = u.co2Saved + co2;
        let greenScore = Int.abs((newCo2 * 10.0).toInt());
        let updated : UserProfile = {
          u with
          totalRides = u.totalRides + 1;
          totalDistance = u.totalDistance + distanceKm;
          totalPaid = u.totalPaid + fare;
          co2Saved = newCo2;
          caloriesBurned = u.caloriesBurned + calories;
          greenScore;
        };
        users.add(userId, updated);
      };
    };
  };
};
