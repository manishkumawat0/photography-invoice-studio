import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import ServiceLib "../lib/service";
import ServiceTypes "../types/service";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  services : Map.Map<Text, ServiceTypes.Service>,
  serviceCounter : { var count : Nat },
) {
  public query func getAllServices() : async [ServiceTypes.Service] {
    services.values().toArray();
  };

  public query func getService(id : Text) : async ?ServiceTypes.Service {
    services.get(id);
  };

  public shared ({ caller }) func createService(
    req : ServiceTypes.CreateServiceRequest
  ) : async CommonTypes.Result<ServiceTypes.Service> {
    serviceCounter.count += 1;
    ServiceLib.create(services, req, Time.now(), serviceCounter.count);
  };

  public shared ({ caller }) func updateService(
    req : ServiceTypes.UpdateServiceRequest
  ) : async CommonTypes.Result<ServiceTypes.Service> {
    ServiceLib.update(services, req);
  };

  public shared ({ caller }) func deleteService(id : Text) : async CommonTypes.Result<()> {
    ServiceLib.delete(services, id);
  };

  public shared ({ caller }) func seedDefaultServices() : async CommonTypes.Result<()> {
    ServiceLib.seedDefaults(services);
    #ok(());
  };
};
