module {
  public type StudioProfile = {
    studioName : Text;
    ownerName : Text;
    mobile : Text;
    email : Text;
    address : Text;
    upiId : Text;
    gstNumber : Text;
    logoUrl : Text;
    signatureUrl : Text;
    gstPercentage : Float;
    invoicePrefix : Text;
    invoiceStartNumber : Nat;
  };
  public type UpdateStudioProfileRequest = {
    studioName : Text;
    ownerName : Text;
    mobile : Text;
    email : Text;
    address : Text;
    upiId : Text;
    gstNumber : Text;
    logoUrl : Text;
    signatureUrl : Text;
    gstPercentage : Float;
    invoicePrefix : Text;
    invoiceStartNumber : Nat;
  };
};
