import UserTypes "../types/user";
import Common "../types/common";
import UserLib "../lib/user";
import Map "mo:core/Map";
import Principal "mo:core/Principal";

mixin (users : Map.Map<Principal, UserTypes.UserProfile>) {
  public shared ({ caller }) func get_or_create_profile(
    fullName : Text,
    email : Text,
    phone : Text,
  ) : async Common.Result<UserTypes.UserProfile, Text> {
    UserLib.getOrCreate(users, caller, fullName, email, phone);
  };

  public shared query ({ caller }) func get_profile() : async ?UserTypes.UserProfile {
    UserLib.get(users, caller);
  };

  public shared ({ caller }) func update_profile(
    fullName : Text,
    email : Text,
    phone : Text,
  ) : async Common.Result<UserTypes.UserProfile, Text> {
    UserLib.update(users, caller, fullName, email, phone);
  };
};
