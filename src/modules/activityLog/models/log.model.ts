export enum LogEventType {
  Create = "Create",
  Update = "Update",
  Delete = "Delete",
  SetPolicyFolder = "SetPolicyFolder",
  FileSystemSync = "FileSystemSync",
  MoveObject = "MoveObject",
  UpdateFileContent = "UpdateFileContent",
  Unknown = "Unknown",
}

export interface LogEvent {
  type: LogEventType;
  userName: string;
  targetObjectName: string;
  parentFolderName: string;
}

export interface FolderLogModel {
  id: string;
  objectId: string;
  bucketId?: string;
  objectTypeId: string;
  parentId: string | null;
  currentObjectName: string | null;
  objectNameFromLog: string;
  parentNameFromLog: string;
  parentCurrentObjectName: string | null;
  userId: string;
  userName: string;
  operationId: string;
  operationName: LogEventType;
  createdDate: string;
}