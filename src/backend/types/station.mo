import Common "common";

module {
  public type CityId = Common.CityId;

  public type StationStatus = {
    #active;
    #maintenance;
    #offline;
  };

  public type Station = {
    stationId : Text;
    name : Text;
    area : Text;
    city : CityId;
    lat : Float;
    lng : Float;
    totalDocks : Nat;
    availableBikes : Nat;
    availableEbikes : Nat;
    freeDocks : Nat;
    isOpen24x7 : Bool;
    status : StationStatus;
    address : Text;
    lastUpdated : Int;
  };
};
