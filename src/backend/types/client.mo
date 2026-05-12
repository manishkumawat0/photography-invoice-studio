import CommonTypes "common";

module {
  public type Client = {
    id : CommonTypes.Id;
    name : Text;
    mobile : Text;
    whatsapp : Text;
    email : Text;
    address : Text;
    city : Text;
    venueName : Text;
    venueAddress : Text;
    notes : Text;
    photoUrl : Text;
    createdAt : CommonTypes.Timestamp;
    updatedAt : CommonTypes.Timestamp;
  };

  public type CreateClientRequest = {
    name : Text;
    mobile : Text;
    whatsapp : Text;
    email : Text;
    address : Text;
    city : Text;
    venueName : Text;
    venueAddress : Text;
    notes : Text;
    photoUrl : Text;
  };

  public type UpdateClientRequest = {
    id : CommonTypes.Id;
    name : Text;
    mobile : Text;
    whatsapp : Text;
    email : Text;
    address : Text;
    city : Text;
    venueName : Text;
    venueAddress : Text;
    notes : Text;
    photoUrl : Text;
  };
};
