import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import TeamLib "../lib/team";
import TeamTypes "../types/team";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  teamMembers : Map.Map<Text, TeamTypes.TeamMember>,
  teamCounter : { var count : Nat },
) {
  public query func getAllTeamMembers() : async [TeamTypes.TeamMember] {
    teamMembers.values().toArray();
  };

  public query func getTeamMember(id : Text) : async ?TeamTypes.TeamMember {
    teamMembers.get(id);
  };

  public shared ({ caller }) func createTeamMember(
    req : TeamTypes.CreateTeamMemberRequest
  ) : async CommonTypes.Result<TeamTypes.TeamMember> {
    teamCounter.count += 1;
    TeamLib.create(teamMembers, req, Time.now(), teamCounter.count);
  };

  public shared ({ caller }) func updateTeamMember(
    req : TeamTypes.UpdateTeamMemberRequest
  ) : async CommonTypes.Result<TeamTypes.TeamMember> {
    TeamLib.update(teamMembers, req, Time.now());
  };

  public shared ({ caller }) func deleteTeamMember(id : Text) : async CommonTypes.Result<()> {
    TeamLib.delete(teamMembers, id);
  };
};
