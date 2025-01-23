import validationRules from "../../assets/validation/rules.json"

export enum ValidationIDs {
  FolderRule = "folderRule",
  TagRule = "tagRule",
}

export const textValidator = (value: string, type: ValidationIDs) => {
  return !!value.split("")
    .find(item => !validationRules.rules.find(rule => rule.id === type)?.regexValue
    .includes(item.toLowerCase()));
}