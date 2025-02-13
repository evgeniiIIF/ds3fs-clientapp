export interface UserSettings {
  userName: string;
  policy: Policy[];
}

export interface Policy {
  bucketName: string;
  folders: FolderPolicy[]
}

export interface FolderPolicy {
  prefix: string;
  actions: PolicyAction[];
}

export interface UserActions {
  delete: boolean;
  create: boolean;
  upload: boolean;
  tags: boolean;
}

export declare type PolicyAction = "*" | "DeleteObject" | "PutObject" | "PutObjectTagging";