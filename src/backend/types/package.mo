import CommonTypes "common";

module {
  // A single service slot inside a package with optional quantity limits and extra-charge rules.
  public type PackageService = {
    serviceName   : Text;
    pricingType   : Text;    // fixed | per_sheet | per_hour
    includedQuantity : Nat; // 0 = unlimited
    extraChargeRate  : Nat; // price per extra unit (0 if unlimited)
    isLimited     : Bool;   // true when includedQuantity > 0 and overages are charged
  };

  // A named package that can be applied to an invoice.
  public type Package = {
    id          : CommonTypes.Id;
    name        : Text;
    basePrice   : Float;
    description : Text;
    services    : [PackageService];
    createdAt   : CommonTypes.Timestamp;
    updatedAt   : CommonTypes.Timestamp;
  };

  // Extra charge computed when an invoice's actual quantities exceed a package's limits.
  public type PackageExtraCharge = {
    serviceName      : Text;
    expectedQuantity : Nat;  // package-included limit
    actualQuantity   : Nat;  // what was actually delivered
    extraRate        : Nat;  // price per extra unit
    extraTotal       : Nat;  // (actualQuantity - expectedQuantity) * extraRate
  };

  public type CreatePackageRequest = {
    name        : Text;
    basePrice   : Float;
    description : Text;
    services    : [PackageService];
  };

  public type UpdatePackageRequest = {
    id          : CommonTypes.Id;
    name        : Text;
    basePrice   : Float;
    description : Text;
    services    : [PackageService];
  };
};
