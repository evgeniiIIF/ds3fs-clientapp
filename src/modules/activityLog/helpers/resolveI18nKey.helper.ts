import { LogEventType, LogEvent } from "@activityLog/models/log.model";
import { ParseKeys } from "i18next";

const i18nMap = {
  [LogEventType.Create]: {
    folder: "logs.CreateFolder",
    file: "logs.CreateFile",
  },
  [LogEventType.UpdateFileContent]: {
    file: "logs.UpdateFile",
  },
  [LogEventType.SetPolicyFolder]: "logs.SetPolicyFolder",
  [LogEventType.Delete]: {
    folder: "logs.DeleteFolder",
    file: "logs.DeleteFile",
  },
  [LogEventType.Update]: "logs.Update",
  [LogEventType.FileSystemSync]: "logs.SystemSync",
  [LogEventType.MoveObject]: "logs.MoveObject",
  [LogEventType.Unknown]: "logs.UnknownOperation",
} as const;

type I18nKeyFromMap = Extract<ParseKeys, `logs.${Capitalize<string>}`>;

export const resolveI18nKey = (event: LogEvent, isFolder: boolean): I18nKeyFromMap => {
  const entry = i18nMap[event.type];

  if (!entry) {
    return "logs.UnknownOperation";
  }

  if (typeof entry === "string") return entry;

  if (isFolder && "folder" in entry) {
    return entry.folder;
  } else if ("file" in entry) {
    return entry.file;
  }

  return `logs.${event.type}` as I18nKeyFromMap;
};