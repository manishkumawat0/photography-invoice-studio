import CommonTypes "common";

module {
  public type TeamMember = {
    id : CommonTypes.Id;
    name : Text;
    mobile : Text;
    email : Text;
    role : Text;
    dayRateWithCamera : Float;
    dayRateWithoutCamera : Float;
    cameraName : Text;
    equipmentDetails : Text;
    skills : [Text];
    availability : Text; // available|busy|off
    equipment : CommonTypes.Equipment;
    notes : Text;
    photoUrl : Text;
    createdAt : CommonTypes.Timestamp;
    updatedAt : CommonTypes.Timestamp;
  };

  public type CreateTeamMemberRequest = {
    name : Text;
    mobile : Text;
    email : Text;
    role : Text;
    dayRateWithCamera : Float;
    dayRateWithoutCamera : Float;
    cameraName : Text;
    equipmentDetails : Text;
    skills : [Text];
    availability : Text;
    equipment : CommonTypes.Equipment;
    notes : Text;
    photoUrl : Text;
  };

  public type UpdateTeamMemberRequest = {
    id : CommonTypes.Id;
    name : Text;
    mobile : Text;
    email : Text;
    role : Text;
    dayRateWithCamera : Float;
    dayRateWithoutCamera : Float;
    cameraName : Text;
    equipmentDetails : Text;
    skills : [Text];
    availability : Text;
    equipment : CommonTypes.Equipment;
    notes : Text;
    photoUrl : Text;
  };
};
