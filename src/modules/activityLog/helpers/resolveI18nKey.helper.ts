import { LogEventType, LogEvent } from "@activityLog/models/log.model";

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
  ["Unknown"]: "logs.UnknownOperation",
} as const;

type LeafValues<T> =
  T extends string ? T :
  T extends Record<string, infer V> ? LeafValues<V> :
  never;

type I18nKeyFromMap = LeafValues<typeof i18nMap>;

export const resolveI18nKey = (event: LogEvent, isFolder: boolean): I18nKeyFromMap | undefined => {
  const entry = i18nMap[event.type];

  if (!entry) {
    return "logs.UnknownOperation";
  }

  if (typeof entry === "string") return entry;

  if (isFolder && "folder" in entry) {
    return entry.folder;
  }
  if (!isFolder && "file" in entry) {
    return entry.file;
  }

  return `logs.${event.type}` as I18nKeyFromMap;
};