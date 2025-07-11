import validationRules from "../../assets/validation/rules.json";

export enum ValidationIDs {
  FolderRule = "folderRule",
  TagRule = "tagRule",
}

export const textValidator = (value: string, type: ValidationIDs) => {
  const regex = new RegExp(
    validationRules.rules.find(rule => rule.id === type)?.regexValue ?? "", "g"
  );
  return !!value.split("").find(item => !item.match(regex));
};