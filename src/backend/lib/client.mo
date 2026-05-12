import Map "mo:core/Map";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import ClientTypes "../types/client";
import CommonTypes "../types/common";

module {
  func makeId(now : CommonTypes.Timestamp, salt : Nat) : Text {
    "client-" # now.toText() # "-" # salt.toText();
  };

  public func create(
    clients : Map.Map<Text, ClientTypes.Client>,
    req : ClientTypes.CreateClientRequest,
    now : CommonTypes.Timestamp,
    idSalt : Nat,
  ) : CommonTypes.Result<ClientTypes.Client> {
    if (req.name == "") {
      return #err("Client name is required");
    };
    let id = makeId(now, idSalt);
    let client : ClientTypes.Client = {
      id;
      name = req.name;
      mobile = req.mobile;
      whatsapp = req.whatsapp;
      email = req.email;
      address = req.address;
      city = req.city;
      venueName = req.venueName;
      venueAddress = req.venueAddress;
      notes = req.notes;
      photoUrl = req.photoUrl;
      createdAt = now;
      updatedAt = now;
    };
    clients.add(id, client);
    #ok(client);
  };

  public func update(
    clients : Map.Map<Text, ClientTypes.Client>,
    req : ClientTypes.UpdateClientRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<ClientTypes.Client> {
    switch (clients.get(req.id)) {
      case null { #err("Client not found") };
      case (?existing) {
        let updated : ClientTypes.Client = {
          existing with
          name = req.name;
          mobile = req.mobile;
          whatsapp = req.whatsapp;
          email = req.email;
          address = req.address;
          city = req.city;
          venueName = req.venueName;
          venueAddress = req.venueAddress;
          notes = req.notes;
          photoUrl = req.photoUrl;
          updatedAt = now;
        };
        clients.add(req.id, updated);
        #ok(updated);
      };
    };
  };

  public func delete(
    clients : Map.Map<Text, ClientTypes.Client>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (clients.get(id)) {
      case null { #err("Client not found") };
      case (?_) {
        clients.remove(id);
        #ok(());
      };
    };
  };
};
