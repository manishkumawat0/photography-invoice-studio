import Map "mo:core/Map";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import TeamTypes "../types/team";
import CommonTypes "../types/common";

module {
  func makeId(now : CommonTypes.Timestamp, salt : Nat) : Text {
    "team-" # now.toText() # "-" # salt.toText();
  };

  public func create(
    members : Map.Map<Text, TeamTypes.TeamMember>,
    req : TeamTypes.CreateTeamMemberRequest,
    now : CommonTypes.Timestamp,
    idSalt : Nat,
  ) : CommonTypes.Result<TeamTypes.TeamMember> {
    if (req.name == "") {
      return #err("Team member name is required");
    };
    let id = makeId(now, idSalt);
    let member : TeamTypes.TeamMember = {
      id;
      name = req.name;
      mobile = req.mobile;
      email = req.email;
      role = req.role;
      dayRateWithCamera = req.dayRateWithCamera;
      dayRateWithoutCamera = req.dayRateWithoutCamera;
      cameraName = req.cameraName;
      equipmentDetails = req.equipmentDetails;
      skills = req.skills;
      availability = req.availability;
      equipment = req.equipment;
      notes = req.notes;
      photoUrl = req.photoUrl;
      createdAt = now;
      updatedAt = now;
    };
    members.add(id, member);
    #ok(member);
  };

  public func update(
    members : Map.Map<Text, TeamTypes.TeamMember>,
    req : TeamTypes.UpdateTeamMemberRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<TeamTypes.TeamMember> {
    switch (members.get(req.id)) {
      case null { #err("Team member not found") };
      case (?existing) {
        let updated : TeamTypes.TeamMember = {
          existing with
          name = req.name;
          mobile = req.mobile;
          email = req.email;
          role = req.role;
          dayRateWithCamera = req.dayRateWithCamera;
          dayRateWithoutCamera = req.dayRateWithoutCamera;
          cameraName = req.cameraName;
          equipmentDetails = req.equipmentDetails;
          skills = req.skills;
          availability = req.availability;
          equipment = req.equipment;
          notes = req.notes;
          photoUrl = req.photoUrl;
          updatedAt = now;
        };
        members.add(req.id, updated);
        #ok(updated);
      };
    };
  };

  public func delete(
    members : Map.Map<Text, TeamTypes.TeamMember>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (members.get(id)) {
      case null { #err("Team member not found") };
      case (?_) {
        members.remove(id);
        #ok(());
      };
    };
  };
};
