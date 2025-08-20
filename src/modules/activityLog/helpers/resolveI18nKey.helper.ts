import { LogEventType, LogEvent } from "@activityLog/models/log.model";

const i18nMap = {
  [LogEventType.Create]: {
    folder: {
      withParent: "logs.CreateFolderInFolder",
      withoutParent: "logs.CreateFolderInBucket",
    },
    file: {
      withParent: "logs.CreateFileInFolder",
      withoutParent: "logs.CreateFileInBucket",
    },
  },
  [LogEventType.UpdateFileContent]: {
    file: {
      withParent: "logs.UpdateFileInFolder",
      withoutParent: "logs.UpdateFileInBucket",
    },
  },
  [LogEventType.SetPolicyFolder]: {
    withParent: "logs.SetPolicyFolder",
    withoutParent: "logs.SetPolicyBucket",
  },
  [LogEventType.Delete]: {
    folder: {
      withParent: "logs.DeleteFolderInFolder",
      withoutParent: "logs.DeleteFolderInBucket",
    },
    file: {
      withParent: "logs.DeleteFileInFolder",
      withoutParent: "logs.DeleteFileInBucket",
    },
  },
  [LogEventType.Update]: {
    withParent: "logs.UpdateInFolder",
    withoutParent: "logs.UpdateInBucket",
  },
  [LogEventType.FileSystemSync]: {
    withParent: "logs.SystemSyncInFolder",
    withoutParent: "logs.SystemSyncInBucket",
  },
  [LogEventType.MoveObject]: {
    withParent: "logs.MoveObjectInFolder",
    withoutParent: "logs.MoveObjectInBucket",
  },
} as const;

type LeafValues<T> =
  T extends string ? T :
  T extends Record<string, infer V> ? LeafValues<V> :
  never;

type I18nKeyFromMap = LeafValues<typeof i18nMap>;

export const resolveI18nKey = (event: LogEvent, isFolder: boolean): I18nKeyFromMap => {
  const entry = i18nMap[event.type];
  if (typeof entry === "string") return entry;

  const withParent = Boolean(event.parentFolderName);

  if (isFolder && "folder" in entry) {
    return withParent ? entry.folder.withParent : entry.folder.withoutParent;
  }
  if (!isFolder && "file" in entry) {
    return withParent ? entry.file.withParent : entry.file.withoutParent;
  }
  if ("withParent" in entry && "withoutParent" in entry) {
    return withParent ? entry.withParent : entry.withoutParent;
  }

  return `logs.${event.type}` as I18nKeyFromMap;
}