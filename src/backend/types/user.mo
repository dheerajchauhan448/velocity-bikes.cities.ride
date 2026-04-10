module {
  public type UserProfile = {
    userId : Principal;
    fullName : Text;
    email : Text;
    phone : Text;
    totalRides : Nat;
    totalDistance : Float;
    totalPaid : Nat;
    co2Saved : Float;
    caloriesBurned : Nat;
    greenScore : Nat;
    isAdmin : Bool;
    isSuspended : Bool;
    createdAt : Int;
  };
};
