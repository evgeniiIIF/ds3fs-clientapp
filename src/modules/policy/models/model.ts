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

export class FoldersPolicy {
  public policies: PolicyModel[] = [];
  public addPolicy(policy: PolicyModel) {
    const exist = this.policies.find(t => t.prefix === policy.prefix);
    if (exist) {
      exist.actions = [...policy.actions];
    } else {
      this.policies.push(policy);
    }
  }

  public getPolicy(prefix: string | undefined): ObjectPolicyRules {
    if (prefix === undefined) return this.getDefaultUserActions();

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
      policy: actions.some(t => t === PolicyActions.SetPermissions)
    };

    return res;
  }

  public clone(): FoldersPolicy {
    const res = new FoldersPolicy();
    res.policies = [...this.policies];
    return res;
  }

  private getDefaultUserActions(): ObjectPolicyRules {
    return {
      create:  false,
      delete:  false,
      download:  false,
      moveFolder:  false,
      upload:  false,
      addTags:  false,
      deleteTags:  false,
      policy:  false
    };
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
}