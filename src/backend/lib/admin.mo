import AdminTypes "../types/admin";
import UserTypes "../types/user";
import BookingTypes "../types/booking";
import StationTypes "../types/station";
import Common "../types/common";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";

module {
  public type AdminStats = AdminTypes.AdminStats;
  public type UserProfile = UserTypes.UserProfile;
  public type Booking = BookingTypes.Booking;
  public type Result<T, E> = Common.Result<T, E>;

  public func getStats(
    bookings : Map.Map<Text, Booking>,
    rides : Map.Map<Text, BookingTypes.Ride>,
    users : Map.Map<Principal, UserProfile>,
    stations : Map.Map<Text, StationTypes.Station>,
  ) : AdminStats {
    let now = Time.now();
    let oneDayNanos : Int = 24 * 60 * 60 * 1_000_000_000;
    let startOfToday = now - (now % oneDayNanos);

    var totalRidesToday : Nat = 0;
    var totalRevenue : Nat = 0;
    let revenueByCityMap = Map.empty<Text, Nat>();

    for ((_, b) in bookings.entries()) {
      if (b.status == #completed) {
        switch (b.actualFare) {
          case (?fare) {
            totalRevenue += fare;
            let city = stationCityFromId(b.stationId);
            let prev = switch (revenueByCityMap.get(city)) {
              case (?v) { v };
              case null { 0 };
            };
            revenueByCityMap.add(city, prev + fare);
          };
          case null {};
        };
        // Count rides today by end or start time
        let countedToday = switch (b.endTime) {
          case (?endT) { endT >= startOfToday };
          case null {
            switch (b.startTime) {
              case (?startT) { startT >= startOfToday };
              case null { false };
            };
          };
        };
        if (countedToday) {
          totalRidesToday += 1;
        };
      };
    };

    var activeRides : Nat = 0;
    for ((_, r) in rides.entries()) {
      if (r.status == #active or r.status == #paused) {
        activeRides += 1;
      };
    };

    var healthyStations : Nat = 0;
    for ((_, s) in stations.entries()) {
      if (s.status == #active and s.availableBikes >= 2) {
        healthyStations += 1;
      };
    };

    let revenueByCity = revenueByCityMap.entries().toArray();

    {
      totalRidesToday;
      totalRevenue;
      activeRides;
      totalStations = stations.size();
      healthyStations;
      totalUsers = users.size();
      revenueByCity;
      dailyRides = [];
    };
  };

  // Helper: derive city from stationId prefix
  func stationCityFromId(stationId : Text) : Text {
    if (stationId.size() >= 2) {
      let chars = stationId.toArray();
      let p = Text.fromChar(chars[0]) # Text.fromChar(chars[1]);
      if (p == "ch") { "chandigarh" }
      else if (p == "pk") { "panchkula" }
      else if (p == "mo") { "mohali" }
      else { "unknown" };
    } else { "unknown" };
  };
};
