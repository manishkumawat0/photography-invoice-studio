import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import ClientLib "../lib/client";
import ClientTypes "../types/client";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  clients : Map.Map<Text, ClientTypes.Client>,
  clientCounter : { var count : Nat },
) {
  public query func getAllClients() : async [ClientTypes.Client] {
    clients.values().toArray();
  };

  public query func getClient(id : Text) : async ?ClientTypes.Client {
    clients.get(id);
  };

  public shared ({ caller }) func createClient(
    req : ClientTypes.CreateClientRequest
  ) : async CommonTypes.Result<ClientTypes.Client> {
    clientCounter.count += 1;
    ClientLib.create(clients, req, Time.now(), clientCounter.count);
  };

  public shared ({ caller }) func updateClient(
    req : ClientTypes.UpdateClientRequest
  ) : async CommonTypes.Result<ClientTypes.Client> {
    ClientLib.update(clients, req, Time.now());
  };

  public shared ({ caller }) func deleteClient(id : Text) : async CommonTypes.Result<()> {
    ClientLib.delete(clients, id);
  };
};
