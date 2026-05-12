import AccessControl "mo:caffeineai-authorization/access-control";
import StudioLib "../lib/studio";
import StudioTypes "../types/studio";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  studioProfile : { var profile : ?StudioTypes.StudioProfile },
) {
  public query func getStudioProfile() : async ?StudioTypes.StudioProfile {
    studioProfile.profile;
  };

  public shared ({ caller }) func saveStudioProfile(
    profile : StudioTypes.StudioProfile
  ) : async CommonTypes.Result<()> {
    switch (StudioLib.validate(profile)) {
      case (#err(e)) { return #err(e) };
      case (#ok(())) {};
    };
    studioProfile.profile := ?profile;
    #ok(());
  };
};
