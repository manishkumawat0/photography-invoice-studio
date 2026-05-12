import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import TemplateLib "../lib/template";
import TemplateTypes "../types/template";
import CommonTypes "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  templates : Map.Map<Text, TemplateTypes.CustomTemplate>,
  templateCounter : { var count : Nat },
) {
  public query func getAllTemplates() : async [TemplateTypes.CustomTemplate] {
    TemplateLib.getAll(templates);
  };

  public shared ({ caller }) func createTemplate(
    req : TemplateTypes.CreateTemplateRequest
  ) : async CommonTypes.Result<TemplateTypes.CustomTemplate> {
    templateCounter.count += 1;
    TemplateLib.create(templates, req, Time.now(), templateCounter.count);
  };

  public shared ({ caller }) func deleteTemplate(
    id : Text
  ) : async CommonTypes.Result<()> {
    TemplateLib.delete(templates, id);
  };
};
