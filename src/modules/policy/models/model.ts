export interface PolicyModel {
  prefix: string;
  actions: number[];
}

export enum PolicyActions {
  None = 0,
  GetListObject = 2,
  GetObject = 4,
  GetListBucket = 8,
  AddFilesOrFolders = 16,
  EditFolder = 32,
  DeleteFolder = 64,
  Download = 128,
  SetPermissions = 256,
  GetFileVersions = 512,
  MovingObjects = 1024,
  EditFoldersOrFilesInFolder = 2048
}

export class ObjectsPolicy {
  public policies: PolicyModel[] = [];
  public addPolicy(policy: PolicyModel) {
    const exist = this.policies.find(t => t.prefix === policy.prefix);
    if (exist) {
      exist.actions = [...policy.actions];
    } else {
      this.policies.push(policy);
    }
  }

  public getPolicy(prefix: string): ObjectPolicyRules {
    if (!prefix || prefix === "/") {
      prefix = "*";
    }

    const actions = this.policies.find(t => t.prefix === prefix)?.actions ?? [];
    const res: ObjectPolicyRules = {
      create: actions.some(t => t === PolicyActions.AddFilesOrFolders),
      delete: actions.some(t => t === PolicyActions.DeleteFolder),
      download: actions.some(t => t === PolicyActions.Download),
      moveFolder: actions.some(t => t === PolicyActions.MovingObjects),
      upload: actions.some(t => t === PolicyActions.AddFilesOrFolders),
      addTags: actions.some(t => t === PolicyActions.AddFilesOrFolders),
      deleteTags: actions.some(t => t === PolicyActions.DeleteFolder),
      policy: actions.some(t => t === PolicyActions.SetPermissions),
      viewContent: actions.some(t => t === PolicyActions.GetListObject),
      fileVersions: actions.some(t => t === PolicyActions.GetFileVersions)
    };

    return res;
  }

  public clone(): ObjectsPolicy {
    const res = new ObjectsPolicy();
    res.policies = [...this.policies];
    return res;
  }
}

export interface ObjectPolicyRules {
  create: boolean;
  delete: boolean;
  upload: boolean;
  moveFolder: boolean;
  download: boolean;
  addTags: boolean;
  deleteTags: boolean;
  policy: boolean;
  viewContent: boolean;
  fileVersions: boolean;
}

export enum ObjectType {
  File,
  Folder,
  Bucket
}