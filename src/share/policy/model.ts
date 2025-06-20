export interface PolicyModel {
  prefix: string;
  actions: number[];
}

enum PolicyActions {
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

export class FoldersPolicy {
  constructor() {
    //
  }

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
    const actions = this.policies.find(t => t.prefix === prefix)?.actions ?? [];
    return {
      create: true, //actions.some(t => t === PolicyActions.EditFoldersOrFilesInFolder),
      delete: true, //actions.some(t => t === PolicyActions.DeleteFolder),
      download: true, //actions.some(t => t === PolicyActions.Download),
      moveFolder: true, //actions.some(t => t === PolicyActions.MovingObjects),
      upload: true, //actions.some(t => t === PolicyActions.AddFilesOrFolders),
      tags: true
    };
  }
}

export interface ObjectPolicyRules {
  create: boolean;
  delete: boolean;
  upload: boolean;
  moveFolder: boolean;
  download: boolean;
  tags: boolean;
}