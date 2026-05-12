import CommonTypes "common";

module {
  // Custom wedding program template (persisted permanently)
  // Used for custom rituals like Gangoj, Bindoli, etc.
  public type CustomTemplate = {
    id : Text;
    name : Text;
    description : Text;
    category : Text; // wedding_program|custom_event|other
    notes : Text;
    isDefault : Bool;
    createdAt : CommonTypes.Timestamp;
  };

  public type CreateCustomTemplateRequest = {
    name : Text;
    description : Text;
    category : Text;
    notes : Text;
    isDefault : Bool;
  };

  public type UpdateCustomTemplateRequest = {
    id : Text;
    name : Text;
    description : Text;
    category : Text;
    notes : Text;
    isDefault : Bool;
  };

  // Simple create request for template-api mixin
  public type CreateTemplateRequest = {
    name : Text;
    category : Text;
    notes : Text;
  };
};
