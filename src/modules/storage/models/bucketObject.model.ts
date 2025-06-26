import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-slice";
import { getFileNameByPrefix, getFolderNameByPrefix } from "@share/helpers/fileNames.helper";
import { PolicyModel } from "@share/policy/model";
import { TagModel } from "./tag.model";

export enum BucketObjectType {
  Folder = 0,
  File = 1,
}

export abstract class BucketObjectModel {
  public type!: BucketObjectType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public static create(obj: any): BucketFolderModel | BucketFileModel | null {
    try {
      if (obj) {
        return new BucketFileModel(
          obj.name,
          obj.size,
          obj.contentType,
          obj.lastModifiedDate,
          obj.userName,
          obj.createDate
        );
      }
      return null;
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(e);
      return null;
    }
  }
}

export class BucketContainer {
  public folders!: BucketFolderModel[];
  public files!: BucketFileModel[];
  public isPseudo!: boolean;
  public isThereMore!: boolean;
  public isVersioning!: boolean;
  public policy!: PolicyModel;
}

export class BucketFileModel extends BucketObjectModel {
  constructor(
    name: string,
    size: number,
    contentType: string,
    lastModifiedDate: Date,
    userName: string,
    createDate: Date
  ) {
    super();
    this.name = getFileNameByPrefix(name);
    this.size = size;
    this.type = BucketObjectType.File;
    this.contentType = contentType;
    this.lastModifiedDate = lastModifiedDate;
    this.userName = userName;
    this.createDate = createDate;
  }

  public name!: string;
  public prefix!: string;
  public size!: number;
  public contentType!: string;
  public lastModifiedDate!: Date;
  public userName?: string;
  public createDate: Date;
}

export class BucketFolderModel extends BucketObjectModel {
  constructor(prefix: string) {
    super();
    this.prefix = prefix;
    this.name = getFolderNameByPrefix(prefix);
    this.type = BucketObjectType.Folder;
    this.folders = [];
  }
  public folders: BucketFolder[];
  public prefix!: string;
  public name!: string;
}

export class BucketFileInfo {
  public id!: string;
  public bucket!: string;
  public name!: string;
  public lastModifiedDate!: Date;
  public prefix!: string;
  public size!: number;
  public versionId!: string;
  public tags!: TagModel[];
  public userName!: string;
  public createDate!: Date;
  public versions!: string[];
  public contentType!: string;
}
