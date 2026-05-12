import Map "mo:core/Map";
import CommonTypes "../types/common";
import TemplateTypes "../types/template";

module {
  func makeId(now : Int, salt : Nat) : Text {
    "tmpl-" # now.toText() # "-" # salt.toText();
  };

  public func create(
    templates : Map.Map<Text, TemplateTypes.CustomTemplate>,
    req : TemplateTypes.CreateTemplateRequest,
    now : CommonTypes.Timestamp,
    idSalt : Nat,
  ) : CommonTypes.Result<TemplateTypes.CustomTemplate> {
    if (req.name == "") {
      return #err("Template name is required");
    };
    let id = makeId(now, idSalt);
    let tmpl : TemplateTypes.CustomTemplate = {
      id;
      name = req.name;
      description = "";
      category = req.category;
      notes = req.notes;
      isDefault = false;
      createdAt = now;
    };
    templates.add(id, tmpl);
    #ok(tmpl);
  };

  public func getAll(
    templates : Map.Map<Text, TemplateTypes.CustomTemplate>
  ) : [TemplateTypes.CustomTemplate] {
    templates.values().toArray();
  };

  public func delete(
    templates : Map.Map<Text, TemplateTypes.CustomTemplate>,
    id : CommonTypes.Id,
  ) : CommonTypes.Result<()> {
    switch (templates.get(id)) {
      case null { #err("Template not found") };
      case (?_) {
        templates.remove(id);
        #ok(());
      };
    };
  };
};
