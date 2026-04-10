module {
  // Cross-cutting primitive types
  public type CityId = Text; // "chandigarh" | "panchkula" | "mohali"

  public type Timestamp = Int; // nanoseconds from Time.now()

  public type Result<T, E> = { #ok : T; #err : E };
};
