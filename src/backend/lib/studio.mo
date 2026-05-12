import StudioTypes "../types/studio";
import CommonTypes "../types/common";

module {
  public func getDefaultProfile() : StudioTypes.StudioProfile {
    {
      studioName = "";
      ownerName = "";
      mobile = "";
      email = "";
      address = "";
      upiId = "";
      gstNumber = "";
      logoUrl = "";
      signatureUrl = "";
      gstPercentage = 18.0;
      invoicePrefix = "INV";
      invoiceStartNumber = 1;
    };
  };

  public func validate(profile : StudioTypes.StudioProfile) : CommonTypes.Result<()> {
    if (profile.studioName == "") {
      return #err("Studio name is required");
    };
    #ok(());
  };
};
