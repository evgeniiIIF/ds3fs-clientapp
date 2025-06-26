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
  public policies: PolicyModel[] = [];
  public addPolicy(policy: PolicyModel) {
    // if (policy.prefix.indexOf("11") > -1) {
    //   policy.actions = []; //[1024];
    // }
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
      create: actions.some(t => t === PolicyActions.EditFoldersOrFilesInFolder),
      delete: actions.some(t => t === PolicyActions.DeleteFolder),
      download: actions.some(t => t === PolicyActions.Download),
      moveFolder: actions.some(t => t === PolicyActions.MovingObjects),
      upload: actions.some(t => t === PolicyActions.AddFilesOrFolders),
      tags: true
    };

    return res;
  }

  public clone(): FoldersPolicy {
    const res = new FoldersPolicy();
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
  tags: boolean;
}