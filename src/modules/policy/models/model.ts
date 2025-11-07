export interface PolicyModel {
  prefix: string;
  actions: number[];
}

export enum PolicyActions {
  None = 0,
  GetListObject = 2,
  GetObject = 4,
  GetListBucket = 8,
  AddFiles = 16,
  EditFolder = 32,
  DeleteFolder = 64,
  Download = 128,
  SetPermissions = 256,
  GetFileVersions = 512,
  MovingObjects = 1024,
  AddFolders = 2048,
  EditFiles = 4096,
  AllRights = 8192,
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

    const actions = [...this.policies].find(t => t.prefix === prefix)?.actions ?? [];

    if (actions.some(t => t === PolicyActions.AllRights)) {
      actions.push(PolicyActions.AddFolders);
      actions.push(PolicyActions.EditFolder);
      actions.push(PolicyActions.DeleteFolder);
      actions.push(PolicyActions.Download);
      actions.push(PolicyActions.MovingObjects);
      actions.push(PolicyActions.AddFiles);
      actions.push(PolicyActions.SetPermissions);
      actions.push(PolicyActions.GetListObject);
      actions.push(PolicyActions.GetFileVersions);
      actions.push(PolicyActions.EditFiles);
    }

    const res: ObjectPolicyRules = {
      create: actions.some(t => t === PolicyActions.AddFolders),
      delete: actions.some(t => t === PolicyActions.DeleteFolder),
      download: actions.some(t => t === PolicyActions.Download),
      moveFolder: actions.some(t => t === PolicyActions.MovingObjects),
      upload: actions.some(t => t === PolicyActions.AddFiles),
      addTags: actions.some(t => t === PolicyActions.AddFiles),
      deleteTags: actions.some(t => t === PolicyActions.DeleteFolder),
      policy: actions.some(t => t === PolicyActions.SetPermissions),
      viewContent: actions.some(t => t === PolicyActions.GetListObject),
      fileVersions: actions.some(t => t === PolicyActions.GetFileVersions),
      editFiles: actions.some(t => t === PolicyActions.EditFiles),
      editFolder: actions.some(t => t === PolicyActions.EditFolder),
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
  editFiles: boolean;
  editFolder: boolean;
}

export enum ObjectType {
  File,
  Folder,
  Bucket
}