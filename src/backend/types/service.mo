import CommonTypes "common";

module {
  public type Service = {
    id : CommonTypes.Id;
    name : Text;
    description : Text;
    pricingType : Text; // fixed|per_hour|per_sheet
    basePrice : Float;
    isActive : Bool;
    category : Text; // photography|videography|drone|pre_wedding|reel|editing|album|travel|traditional_video|custom
  };

  public type CreateServiceRequest = {
    name : Text;
    description : Text;
    pricingType : Text;
    basePrice : Float;
    isActive : Bool;
    category : Text;
  };

  public type UpdateServiceRequest = {
    id : CommonTypes.Id;
    name : Text;
    description : Text;
    pricingType : Text;
    basePrice : Float;
    isActive : Bool;
    category : Text;
  };
};
