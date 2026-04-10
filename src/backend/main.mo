import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import StationTypes "types/station";
import BookingTypes "types/booking";
import UserTypes "types/user";
import StationApi "mixins/station-api";
import UserApi "mixins/user-api";
import BookingApi "mixins/booking-api";
import RideApi "mixins/ride-api";
import AdminApi "mixins/admin-api";

actor {
  // --- Access control ---
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // --- Stable state ---
  let stations = Map.empty<Text, StationTypes.Station>();
  let users = Map.empty<Principal, UserTypes.UserProfile>();
  let bookings = Map.empty<Text, BookingTypes.Booking>();
  let rides = Map.empty<Text, BookingTypes.Ride>();
  var seeded : Bool = false;

  // --- Mixin composition ---
  include StationApi(stations, users, accessControlState);
  include UserApi(users);
  include BookingApi(bookings, stations, users);
  include RideApi(rides, bookings, users);
  include AdminApi(users, bookings, rides, stations, accessControlState);

  // --- Station seeding ---
  func seedStations() {
    if (seeded) return;
    seeded := true;
    let now = Time.now();

    func addStation(
      id : Text, name : Text, area : Text, city : Text,
      lat : Float, lng : Float,
      totalDocks : Nat, availableBikes : Nat, availableEbikes : Nat, freeDocks : Nat,
      isOpen24x7 : Bool,
    ) {
      stations.add(id, {
        stationId = id;
        name;
        area;
        city;
        lat;
        lng;
        totalDocks;
        availableBikes;
        availableEbikes;
        freeDocks;
        isOpen24x7;
        status = #active;
        address = area # ", " # name;
        lastUpdated = now;
      });
    };

    // Chandigarh — 14 stations
    addStation("ch1",  "Sector 17 Plaza",           "Sector 17",      "chandigarh", 30.7400, 76.7840, 20, 14, 7,  6, true);
    addStation("ch2",  "Sector 22 Market",           "Sector 22",      "chandigarh", 30.7326, 76.7885, 15, 10, 4,  5, false);
    addStation("ch3",  "Chandigarh Railway Station", "Sector 17",      "chandigarh", 30.7240, 76.8189, 25, 18, 9,  7, true);
    addStation("ch4",  "Rock Garden",                "Sector 1",       "chandigarh", 30.7524, 76.8089, 15, 9,  4,  6, false);
    addStation("ch5",  "Sukhna Lake",                "Sector 1",       "chandigarh", 30.7526, 76.8182, 20, 15, 8,  5, true);
    addStation("ch6",  "Sector 35 Hub",              "Sector 35",      "chandigarh", 30.7138, 76.7989, 18, 12, 5,  6, false);
    addStation("ch7",  "ISBT Sector 17",             "Sector 17",      "chandigarh", 30.7305, 76.7779, 22, 16, 6,  6, true);
    addStation("ch8",  "PGI Hospital",               "Sector 12",      "chandigarh", 30.7643, 76.7761, 20, 11, 5,  9, true);
    addStation("ch9",  "Capitol Complex",            "Sector 1",       "chandigarh", 30.7597, 76.8060, 15, 8,  3,  7, false);
    addStation("ch10", "Elante Mall",                "Industrial Area", "chandigarh", 30.7057, 76.8013, 25, 20, 10, 5, true);
    addStation("ch11", "Sector 43 Bus Stand",        "Sector 43",      "chandigarh", 30.7080, 76.7942, 18, 13, 5,  5, true);
    addStation("ch12", "Rose Garden",                "Sector 16",      "chandigarh", 30.7446, 76.7990, 15, 6,  2,  9, false);
    addStation("ch13", "Sector 7 Market",            "Sector 7",       "chandigarh", 30.7441, 76.8005, 12, 7,  3,  5, false);
    addStation("ch14", "Tribune Chowk",              "Sector 29",      "chandigarh", 30.7186, 76.7856, 16, 11, 4,  5, true);

    // Panchkula — 12 stations
    addStation("pk1",  "Sector 5 Hub",               "Sector 5",       "panchkula",  30.6955, 76.8520, 18, 12, 5,  6, true);
    addStation("pk2",  "Panchkula Bus Stand",         "Sector 1",       "panchkula",  30.6929, 76.8472, 20, 15, 6,  5, true);
    addStation("pk3",  "Kalka Railway Station",       "Kalka",          "panchkula",  30.8435, 76.9466, 15, 9,  3,  6, false);
    addStation("pk4",  "Mansa Devi Temple",           "Mansa Devi",     "panchkula",  30.7350, 76.8525, 12, 7,  2,  5, false);
    addStation("pk5",  "Sector 11 Market",            "Sector 11",      "panchkula",  30.7105, 76.8644, 15, 10, 4,  5, false);
    addStation("pk6",  "Sector 15 Park",              "Sector 15",      "panchkula",  30.7162, 76.8601, 12, 8,  3,  4, false);
    addStation("pk7",  "Industrial Area Phase 1",     "Industrial Area", "panchkula", 30.7009, 76.8442, 18, 13, 5,  5, true);
    addStation("pk8",  "Pinjore Gardens",             "Pinjore",        "panchkula",  30.7988, 76.9067, 15, 10, 4,  5, false);
    addStation("pk9",  "Sector 20 Hub",               "Sector 20",      "panchkula",  30.7205, 76.8640, 15, 11, 4,  4, false);
    addStation("pk10", "MDC Sector 4",                "MDC",            "panchkula",  30.6979, 76.8549, 12, 7,  2,  5, false);
    addStation("pk11", "Grain Market",                "Sector 21",      "panchkula",  30.7220, 76.8520, 12, 8,  3,  4, true);
    addStation("pk12", "Raipur Rani",                 "Raipur Rani",    "panchkula",  30.6280, 76.8990, 10, 6,  2,  4, false);

    // Mohali — 14 stations
    addStation("mo1",  "Phase 7 Hub",                "Phase 7",        "mohali",     30.7060, 76.7178, 20, 15, 8,  5, true);
    addStation("mo2",  "Phase 10 Market",             "Phase 10",       "mohali",     30.7003, 76.7124, 18, 12, 6,  6, false);
    addStation("mo3",  "Mohali Cricket Stadium",      "Sector 16",      "mohali",     30.6892, 76.7183, 25, 18, 10, 7, true);
    addStation("mo4",  "Aerocity",                    "Aerocity",       "mohali",     30.6850, 76.7592, 20, 14, 8,  6, true);
    addStation("mo5",  "GMADA IT City",               "IT City",        "mohali",     30.7177, 76.6980, 22, 16, 9,  6, true);
    addStation("mo6",  "Phase 3B2",                   "Phase 3B2",      "mohali",     30.6949, 76.7271, 15, 9,  4,  6, false);
    addStation("mo7",  "Sector 63 Market",            "Sector 63",      "mohali",     30.7025, 76.7067, 18, 12, 5,  6, true);
    addStation("mo8",  "Mohali Bus Stand",            "Phase 1",        "mohali",     30.7100, 76.7120, 20, 14, 6,  6, true);
    addStation("mo9",  "Phase 11 Hub",                "Phase 11",       "mohali",     30.6941, 76.7081, 15, 10, 4,  5, false);
    addStation("mo10", "NIPER",                       "Sector 67",      "mohali",     30.6835, 76.7273, 12, 7,  3,  5, false);
    addStation("mo11", "Wave Estate",                 "Sector 99",      "mohali",     30.7233, 76.7090, 18, 13, 6,  5, false);
    addStation("mo12", "ISBT Mohali",                 "Phase 1",        "mohali",     30.7086, 76.7218, 20, 15, 7,  5, true);
    addStation("mo13", "Sector 70 Market",            "Sector 70",      "mohali",     30.6786, 76.7189, 15, 9,  3,  6, false);
    addStation("mo14", "Kharar Bus Stand",            "Kharar",         "mohali",     30.7454, 76.6477, 12, 8,  3,  4, true);
  };

  seedStations();
};
