import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import TeamAssignmentLib "../lib/teamassignment";
import TeamAssignmentTypes "../types/teamassignment";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  teamAssignments : Map.Map<Text, TeamAssignmentTypes.TeamAssignment>,
  assignmentCounter : { var count : Nat },
) {
  public query func getAllTeamAssignments() : async [TeamAssignmentTypes.TeamAssignment] {
    teamAssignments.values().toArray();
  };

  public query func getTeamAssignment(id : Text) : async ?TeamAssignmentTypes.TeamAssignment {
    teamAssignments.get(id);
  };

  public query func getTeamAssignmentsByMember(
    memberId : Text
  ) : async [TeamAssignmentTypes.TeamAssignment] {
    TeamAssignmentLib.getByMember(teamAssignments, memberId);
  };

  public query func getTeamAssignmentsByInvoice(
    invoiceId : Text
  ) : async [TeamAssignmentTypes.TeamAssignment] {
    TeamAssignmentLib.getByInvoice(teamAssignments, invoiceId);
  };

  public query func getTeamAssignmentsByDate(
    date : Text
  ) : async [TeamAssignmentTypes.TeamAssignment] {
    TeamAssignmentLib.getByDate(teamAssignments, date);
  };

  public shared ({ caller }) func createTeamAssignment(
    req : TeamAssignmentTypes.CreateTeamAssignmentRequest
  ) : async CommonTypes.Result<TeamAssignmentTypes.TeamAssignment> {
    assignmentCounter.count += 1;
    TeamAssignmentLib.create(teamAssignments, req, Time.now(), assignmentCounter.count);
  };

  public shared ({ caller }) func updateTeamAssignment(
    req : TeamAssignmentTypes.UpdateTeamAssignmentRequest
  ) : async CommonTypes.Result<TeamAssignmentTypes.TeamAssignment> {
    TeamAssignmentLib.update(teamAssignments, req, Time.now());
  };

  public shared ({ caller }) func deleteTeamAssignment(
    id : Text
  ) : async CommonTypes.Result<()> {
    TeamAssignmentLib.delete(teamAssignments, id);
  };
};
