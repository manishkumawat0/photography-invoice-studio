import Map "mo:core/Map";
import TeamAssignmentTypes "../types/teamassignment";
import CommonTypes "../types/common";

module {
  public func create(
    assignments : Map.Map<Text, TeamAssignmentTypes.TeamAssignment>,
    req : TeamAssignmentTypes.CreateTeamAssignmentRequest,
    now : CommonTypes.Timestamp,
    idSalt : Nat,
  ) : CommonTypes.Result<TeamAssignmentTypes.TeamAssignment> {
    if (req.memberId == "") {
      return #err("Member ID is required");
    };
    let id = "assign-" # now.toText() # "-" # idSalt.toText();
    let assignment : TeamAssignmentTypes.TeamAssignment = {
      id;
      memberId = req.memberId;
      memberName = req.memberName;
      invoiceId = req.invoiceId;
      clientId = req.clientId;
      clientName = req.clientName;
      eventType = req.eventType;
      programName = req.programName;
      date = req.date;
      startTime = req.startTime;
      endTime = req.endTime;
      location = req.location;
      notes = req.notes;
      createdAt = now;
      updatedAt = now;
    };
    assignments.add(id, assignment);
    #ok(assignment);
  };

  public func update(
    assignments : Map.Map<Text, TeamAssignmentTypes.TeamAssignment>,
    req : TeamAssignmentTypes.UpdateTeamAssignmentRequest,
    now : CommonTypes.Timestamp,
  ) : CommonTypes.Result<TeamAssignmentTypes.TeamAssignment> {
    switch (assignments.get(req.id)) {
      case null { #err("Assignment not found") };
      case (?existing) {
        let updated : TeamAssignmentTypes.TeamAssignment = {
          existing with
          memberId = req.memberId;
          memberName = req.memberName;
          invoiceId = req.invoiceId;
          clientId = req.clientId;
          clientName = req.clientName;
          eventType = req.eventType;
          programName = req.programName;
          date = req.date;
          startTime = req.startTime;
          endTime = req.endTime;
          location = req.location;
          notes = req.notes;
          updatedAt = now;
        };
        assignments.add(req.id, updated);
        #ok(updated);
      };
    };
  };

  public func delete(
    assignments : Map.Map<Text, TeamAssignmentTypes.TeamAssignment>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (assignments.get(id)) {
      case null { #err("Assignment not found") };
      case (?_) {
        assignments.remove(id);
        #ok(());
      };
    };
  };

  // Return all assignments for a given team member.
  public func getByMember(
    assignments : Map.Map<Text, TeamAssignmentTypes.TeamAssignment>,
    memberId : Text,
  ) : [TeamAssignmentTypes.TeamAssignment] {
    assignments.values().filter(
      func(a : TeamAssignmentTypes.TeamAssignment) : Bool { a.memberId == memberId }
    ).toArray();
  };

  // Return all assignments for a given invoice.
  public func getByInvoice(
    assignments : Map.Map<Text, TeamAssignmentTypes.TeamAssignment>,
    invoiceId : Text,
  ) : [TeamAssignmentTypes.TeamAssignment] {
    assignments.values().filter(
      func(a : TeamAssignmentTypes.TeamAssignment) : Bool { a.invoiceId == invoiceId }
    ).toArray();
  };

  // Return all assignments for a given date (ISO string).
  public func getByDate(
    assignments : Map.Map<Text, TeamAssignmentTypes.TeamAssignment>,
    date : Text,
  ) : [TeamAssignmentTypes.TeamAssignment] {
    assignments.values().filter(
      func(a : TeamAssignmentTypes.TeamAssignment) : Bool { a.date == date }
    ).toArray();
  };
};
