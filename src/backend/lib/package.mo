import Map "mo:core/Map";
import PackageTypes "../types/package";
import CommonTypes "../types/common";

module {
  public func create(
    packages : Map.Map<Text, PackageTypes.Package>,
    req : PackageTypes.CreatePackageRequest,
    now : CommonTypes.Timestamp,
    idSalt : Nat,
  ) : CommonTypes.Result<PackageTypes.Package> {
    if (req.name == "") {
      return #err("Package name is required");
    };
    let id = "pkg-" # now.toText() # "-" # idSalt.toText();
    let pkg : PackageTypes.Package = {
      id;
      name = req.name;
      basePrice = req.basePrice;
      description = req.description;
      services = req.services;
      createdAt = now;
      updatedAt = now;
    };
    packages.add(id, pkg);
    #ok(pkg);
  };

  public func update(
    packages : Map.Map<Text, PackageTypes.Package>,
    req : PackageTypes.UpdatePackageRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<PackageTypes.Package> {
    switch (packages.get(req.id)) {
      case null { #err("Package not found") };
      case (?existing) {
        let updated : PackageTypes.Package = {
          existing with
          name = req.name;
          basePrice = req.basePrice;
          description = req.description;
          services = req.services;
          updatedAt = now;
        };
        packages.add(req.id, updated);
        #ok(updated);
      };
    };
  };

  public func delete(
    packages : Map.Map<Text, PackageTypes.Package>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (packages.get(id)) {
      case null { #err("Package not found") };
      case (?_) {
        packages.remove(id);
        #ok(());
      };
    };
  };

  // Compute extra charges when actual per-service quantities exceed package limits.
  public func computeExtraCharges(
    pkg : PackageTypes.Package,
    actualQuantities : [(Text, Nat)],
  ) : [PackageTypes.PackageExtraCharge] {
    let results = pkg.services.filterMap(
      func(svc) {
        if (not svc.isLimited) { return null };
        let actualOpt = actualQuantities.find(
          func((name, _) : (Text, Nat)) : Bool { name == svc.serviceName }
        );
        switch (actualOpt) {
          case null { null };
          case (?(_, actualQty)) {
            if (actualQty > svc.includedQuantity) {
              let extra = actualQty - svc.includedQuantity;
              ?{
                serviceName = svc.serviceName;
                expectedQuantity = svc.includedQuantity;
                actualQuantity = actualQty;
                extraRate = svc.extraChargeRate;
                extraTotal = extra * svc.extraChargeRate;
              };
            } else {
              null;
            };
          };
        };
      }
    );
    results;
  };
};
