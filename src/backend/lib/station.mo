import Types "../types/station";
import Common "../types/common";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";

module {
  public type Station = Types.Station;
  public type StationStatus = Types.StationStatus;
  public type CityId = Common.CityId;
  public type Result<T, E> = Common.Result<T, E>;

  public func getAll(stations : Map.Map<Text, Station>) : [Station] {
    let buf = List.empty<Station>();
    for ((_, s) in stations.entries()) {
      buf.add(s);
    };
    buf.toArray();
  };

  public func getByCity(stations : Map.Map<Text, Station>, city : CityId) : [Station] {
    let buf = List.empty<Station>();
    for ((_, s) in stations.entries()) {
      if (s.city == city) {
        buf.add(s);
      };
    };
    buf.toArray();
  };

  public func getById(stations : Map.Map<Text, Station>, stationId : Text) : ?Station {
    stations.get(stationId);
  };

  public func updateCounts(
    stations : Map.Map<Text, Station>,
    stationId : Text,
    availableBikes : Nat,
    availableEbikes : Nat,
    freeDocks : Nat,
  ) : Result<(), Text> {
    switch (stations.get(stationId)) {
      case null { #err("Station not found: " # stationId) };
      case (?s) {
        let updated : Station = {
          s with
          availableBikes;
          availableEbikes;
          freeDocks;
          lastUpdated = Time.now();
        };
        stations.add(stationId, updated);
        #ok(());
      };
    };
  };

  public func create(stations : Map.Map<Text, Station>, station : Station) : Result<Station, Text> {
    switch (stations.get(station.stationId)) {
      case (?_) { #err("Station already exists: " # station.stationId) };
      case null {
        let withTime : Station = { station with lastUpdated = Time.now() };
        stations.add(station.stationId, withTime);
        #ok(withTime);
      };
    };
  };

  public func adminUpdate(
    stations : Map.Map<Text, Station>,
    stationId : Text,
    status : StationStatus,
    availableBikes : Nat,
    availableEbikes : Nat,
    freeDocks : Nat,
  ) : Result<Station, Text> {
    switch (stations.get(stationId)) {
      case null { #err("Station not found: " # stationId) };
      case (?s) {
        let updated : Station = {
          s with
          status;
          availableBikes;
          availableEbikes;
          freeDocks;
          lastUpdated = Time.now();
        };
        stations.add(stationId, updated);
        #ok(updated);
      };
    };
  };

  public func delete(stations : Map.Map<Text, Station>, stationId : Text) : Result<(), Text> {
    switch (stations.get(stationId)) {
      case null { #err("Station not found: " # stationId) };
      case (?_) {
        stations.remove(stationId);
        #ok(());
      };
    };
  };

  public func rebalance(
    stations : Map.Map<Text, Station>,
    fromStationId : Text,
    toStationId : Text,
    count : Nat,
  ) : Result<(), Text> {
    switch (stations.get(fromStationId), stations.get(toStationId)) {
      case (null, _) { #err("Source station not found: " # fromStationId) };
      case (_, null) { #err("Destination station not found: " # toStationId) };
      case (?from, ?to) {
        if (from.availableBikes < count) {
          return #err("Not enough bikes at source station");
        };
        if (to.freeDocks < count) {
          return #err("Not enough free docks at destination station");
        };
        let now = Time.now();
        stations.add(fromStationId, {
          from with
          availableBikes = from.availableBikes - count;
          freeDocks = from.freeDocks + count;
          lastUpdated = now;
        });
        stations.add(toStationId, {
          to with
          availableBikes = to.availableBikes + count;
          freeDocks = to.freeDocks - count;
          lastUpdated = now;
        });
        #ok(());
      };
    };
  };
};
