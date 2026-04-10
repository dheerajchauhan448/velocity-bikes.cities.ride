module {
  public type AdminStats = {
    totalRidesToday : Nat;
    totalRevenue : Nat;
    activeRides : Nat;
    totalStations : Nat;
    healthyStations : Nat;
    totalUsers : Nat;
    revenueByCity : [(Text, Nat)];
    dailyRides : [(Text, Nat)];
  };
};
