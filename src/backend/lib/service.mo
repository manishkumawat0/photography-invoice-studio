import Map "mo:core/Map";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import ServiceTypes "../types/service";
import CommonTypes "../types/common";

module {
  func makeId(now : Int, salt : Nat) : Text {
    "service-" # now.toText() # "-" # salt.toText();
  };

  public func create(
    services : Map.Map<Text, ServiceTypes.Service>,
    req : ServiceTypes.CreateServiceRequest,
    now : Int,
    idSalt : Nat,
  ) : CommonTypes.Result<ServiceTypes.Service> {
    if (req.name == "") {
      return #err("Service name is required");
    };
    let id = makeId(now, idSalt);
    let service : ServiceTypes.Service = {
      id;
      name = req.name;
      description = req.description;
      pricingType = req.pricingType;
      basePrice = req.basePrice;
      isActive = req.isActive;
      category = req.category;
    };
    services.add(id, service);
    #ok(service);
  };

  public func update(
    services : Map.Map<Text, ServiceTypes.Service>,
    req : ServiceTypes.UpdateServiceRequest,
  ) : CommonTypes.Result<ServiceTypes.Service> {
    switch (services.get(req.id)) {
      case null { #err("Service not found") };
      case (?_) {
        let updated : ServiceTypes.Service = {
          id = req.id;
          name = req.name;
          description = req.description;
          pricingType = req.pricingType;
          basePrice = req.basePrice;
          isActive = req.isActive;
          category = req.category;
        };
        services.add(req.id, updated);
        #ok(updated);
      };
    };
  };

  public func delete(
    services : Map.Map<Text, ServiceTypes.Service>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (services.get(id)) {
      case null { #err("Service not found") };
      case (?_) {
        services.remove(id);
        #ok(());
      };
    };
  };

  public func seedDefaults(
    services : Map.Map<Text, ServiceTypes.Service>,
  ) : () {
    let defaults : [(Text, Text, Text, Float, Text)] = [
      ("Photography", "Professional photography service", "fixed", 15000.0, "photography"),
      ("Videography", "Professional videography service", "fixed", 20000.0, "videography"),
      ("Drone", "Aerial drone photography and video", "fixed", 8000.0, "drone"),
      ("Pre Wedding", "Pre-wedding shoot", "fixed", 25000.0, "pre_wedding"),
      ("Reel", "Short reel creation", "fixed", 5000.0, "reel"),
      ("Editing", "Photo and video editing", "fixed", 5000.0, "editing"),
      ("Album", "Printed photo album", "per_sheet", 200.0, "album"),
      ("Travel", "Travel charges", "fixed", 3000.0, "travel"),
      ("Traditional Video", "Traditional long-form video", "per_hour", 1500.0, "traditional_video"),
    ];
    var seedCounter : Nat = 0;
    for ((name, desc, pricing, price, cat) in defaults.vals()) {
      seedCounter += 1;
      let id = "default-service-" # seedCounter.toText();
      let service : ServiceTypes.Service = {
        id;
        name;
        description = desc;
        pricingType = pricing;
        basePrice = price;
        isActive = true;
        category = cat;
      };
      services.add(id, service);
    };
  };
};
