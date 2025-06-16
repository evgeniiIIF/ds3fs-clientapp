import { getFileNameByPrefix } from "@share/helpers/fileNames.helper";
import { FileDataInfo } from "@storage/models/fileDataInfo.model";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-slice";

export enum BucketObjectType {
  Folder = 0,
  File = 1,
}

export abstract class BucketObjectModel {
  public type!: BucketObjectType;
  public static create(obj: any): BucketFolderModel | BucketFileModel | null {
    try {
      if (obj) {
        if (obj.etag) {
          return new BucketFileModel(
            obj.etag,
            obj.name,
            obj.size,
            obj.metadata["content-type"],
            obj.lastModifiedDate,
            obj.userName,
            obj.createDate
          );
        } else if (
          obj.prefix &&
          String(obj.prefix).lastIndexOf("/") === String(obj.prefix).length - 1
        ) {
          return new BucketFolderModel(String(obj.prefix));
        }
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
  public isVersioning!: boolean;
}

export class BucketFileModel extends BucketObjectModel implements FileDataInfo {
  constructor(
    etag: string,
    name: string,
    size: number,
    format: string,
    lastModifiedDate: Date,
    userName: string,
    createDate: Date
  ) {
    super();
    this.etag = etag;
    this.name = getFileNameByPrefix(name);
    this.size = size;
    this.type = BucketObjectType.File;
    this.format = format;
    this.lastModifiedDate = lastModifiedDate;
    this.userName = userName;
    this.createDate = createDate;
  }

  public etag!: string;
  public name!: string;
  public prefix!: string;
  public size!: number;
  public format!: string;
  public lastModifiedDate!: Date;
  public userName?: string;
  public createDate?: Date;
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
  public bucket!: string;
  public name!: string;
  public etag!: string;
  public lastModifiedDate!: Date;
  public fullName!: string;
  public size!: number;
  public versionId!: string;
  public tags!: Record<string, string>;
  public metadata!: Record<string, string>;
  public userName!: string;
  public createDate!: Date;
  public versions!: string[];
}

function getFolderNameByPrefix(prefix: string) {
  const parts = prefix.substring(0, prefix.length - 1).split("/");
  const name = parts.length ? parts[parts.length - 1] : "";
  return name;
}
