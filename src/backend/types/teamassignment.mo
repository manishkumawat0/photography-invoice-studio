import CommonTypes "common";

module {
  // A concrete work assignment linking a team member to a specific client, event, and time slot.
  public type TeamAssignment = {
    id          : CommonTypes.Id;
    memberId    : Text;
    memberName  : Text;
    invoiceId   : Text;
    clientId    : Text;   // empty string if not linked to an existing client record
    clientName  : Text;
    eventType   : Text;
    programName : Text;   // e.g. "Haldi", "Barat", "Reception"
    date        : Text;   // ISO date string e.g. "2026-05-18"
    startTime   : Text;   // e.g. "10:00"
    endTime     : Text;   // e.g. "16:00"
    location    : Text;
    notes       : Text;
    createdAt   : CommonTypes.Timestamp;
    updatedAt   : CommonTypes.Timestamp;
  };

  public type CreateTeamAssignmentRequest = {
    memberId    : Text;
    memberName  : Text;
    invoiceId   : Text;
    clientId    : Text;
    clientName  : Text;
    eventType   : Text;
    programName : Text;
    date        : Text;
    startTime   : Text;
    endTime     : Text;
    location    : Text;
    notes       : Text;
  };

  public type UpdateTeamAssignmentRequest = {
    id          : CommonTypes.Id;
    memberId    : Text;
    memberName  : Text;
    invoiceId   : Text;
    clientId    : Text;
    clientName  : Text;
    eventType   : Text;
    programName : Text;
    date        : Text;
    startTime   : Text;
    endTime     : Text;
    location    : Text;
    notes       : Text;
  };
};
