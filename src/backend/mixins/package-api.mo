import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import PackageLib "../lib/package";
import PackageTypes "../types/package";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  packages : Map.Map<Text, PackageTypes.Package>,
  packageCounter : { var count : Nat },
) {
  public query func getAllPackages() : async [PackageTypes.Package] {
    packages.values().toArray();
  };

  public query func getPackage(id : Text) : async ?PackageTypes.Package {
    packages.get(id);
  };

  public shared ({ caller }) func createPackage(
    req : PackageTypes.CreatePackageRequest
  ) : async CommonTypes.Result<PackageTypes.Package> {
    packageCounter.count += 1;
    PackageLib.create(packages, req, Time.now(), packageCounter.count);
  };

  public shared ({ caller }) func updatePackage(
    req : PackageTypes.UpdatePackageRequest
  ) : async CommonTypes.Result<PackageTypes.Package> {
    PackageLib.update(packages, req, Time.now());
  };

  public shared ({ caller }) func deletePackage(id : Text) : async CommonTypes.Result<()> {
    PackageLib.delete(packages, id);
  };

  // Given a package id and actual per-service quantities, compute extra charges.
  public query func computePackageExtraCharges(
    packageId : Text,
    actualQuantities : [(Text, Nat)],
  ) : async CommonTypes.Result<[PackageTypes.PackageExtraCharge]> {
    switch (packages.get(packageId)) {
      case null { #err("Package not found") };
      case (?pkg) {
        #ok(PackageLib.computeExtraCharges(pkg, actualQuantities));
      };
    };
  };
};
