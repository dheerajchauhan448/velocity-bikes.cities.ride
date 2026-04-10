import StationTypes "../types/station";
import UserTypes "../types/user";
import Common "../types/common";
import StationLib "../lib/station";
import AccessControl "mo:caffeineai-authorization/access-control";
import Map "mo:core/Map";
import Principal "mo:core/Principal";

mixin (
  stations : Map.Map<Text, StationTypes.Station>,
  users : Map.Map<Principal, UserTypes.UserProfile>,
  accessControlState : AccessControl.AccessControlState,
) {
  // Safe admin check that does not trap for unregistered users
  func isAdminSafe(caller : Principal) : Bool {
    switch (accessControlState.userRoles.get(caller)) {
      case (?#admin) { true };
      case _ { false };
    };
  };

  public query func get_stations() : async [StationTypes.Station] {
    StationLib.getAll(stations);
  };

  public query func get_stations_by_city(city : Common.CityId) : async [StationTypes.Station] {
    StationLib.getByCity(stations, city);
  };

  public query func get_station(stationId : Text) : async ?StationTypes.Station {
    StationLib.getById(stations, stationId);
  };

  public shared ({ caller }) func update_station_counts(
    stationId : Text,
    availableBikes : Nat,
    availableEbikes : Nat,
    freeDocks : Nat,
  ) : async Common.Result<(), Text> {
    if (caller.isAnonymous()) {
      return #err("Anonymous callers are not allowed");
    };
    StationLib.updateCounts(stations, stationId, availableBikes, availableEbikes, freeDocks);
  };

  public shared ({ caller }) func create_station(station : StationTypes.Station) : async Common.Result<StationTypes.Station, Text> {
    if (not isAdminSafe(caller)) {
      return #err("Unauthorized: Admin only");
    };
    StationLib.create(stations, station);
  };

  public shared ({ caller }) func admin_update_station(
    stationId : Text,
    status : StationTypes.StationStatus,
    availableBikes : Nat,
    availableEbikes : Nat,
    freeDocks : Nat,
  ) : async Common.Result<StationTypes.Station, Text> {
    if (not isAdminSafe(caller)) {
      return #err("Unauthorized: Admin only");
    };
    StationLib.adminUpdate(stations, stationId, status, availableBikes, availableEbikes, freeDocks);
  };

  public shared ({ caller }) func delete_station(stationId : Text) : async Common.Result<(), Text> {
    if (not isAdminSafe(caller)) {
      return #err("Unauthorized: Admin only");
    };
    StationLib.delete(stations, stationId);
  };

  public shared ({ caller }) func rebalance_bikes(
    fromStation : Text,
    toStation : Text,
    count : Nat,
  ) : async Common.Result<(), Text> {
    if (not isAdminSafe(caller)) {
      return #err("Unauthorized: Admin only");
    };
    StationLib.rebalance(stations, fromStation, toStation, count);
  };
};
