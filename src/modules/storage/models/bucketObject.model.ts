import { getFileNameByPrefix } from "../../../share/helpers/fileNames.helper";

export enum BucketObjectType {
  Folder = 0,
  File = 1
}

export abstract class BucketObjectModel {
  public type!: BucketObjectType;
  public static create(obj: any): BucketFolderModel | BucketFileModel | null {
    try {
      if (obj) {
        if (obj.etag) {
          return new BucketFileModel(obj.etag, obj.name, obj.size, obj.metadata["content-type"], obj.lastModifiedDateTime);
        } else if (obj.prefix && String(obj.prefix).lastIndexOf('/') === String(obj.prefix).length - 1) {
          return new BucketFolderModel(String(obj.prefix));
        }
      }
      return null;
    } catch(e) {
      // eslint-disable-next-line no-console
      console.error(e);
      return null;
    }
  }
}

export class BucketContainer {
  public folders!: any[];
  public files!: any[];
}

export class BucketFileModel extends BucketObjectModel {
  constructor(etag: string, name: string, size: number, format: string, lastModifiedDateTime: string) {
    super();
    this.etag = etag;
    this.name = getFileNameByPrefix(name);
    this.size = size;
    this.type = BucketObjectType.File;
    this.format = format;
    this.lastModifiedDateTime = lastModifiedDateTime;
  }

  public etag!: string;
  public name!: string;
  public prefix!: string;
  public size!: number;
  public format!: string;
  public lastModifiedDateTime!: string;
}

export class BucketFolderModel extends BucketObjectModel {
  constructor(prefix: string) {
    super();
    this.prefix = prefix;    
    this.name = getFolderNameByPrefix(prefix);
    this.type = BucketObjectType.Folder;
  }
  public prefix!: string;
  public name!: string;    
}

export class BucketFileInfo {
  public bucket!: string;
  public name!: string;
  public etag!: string;
  public lastModified!: string;
  public fullName!: string;
  public size!: number;  
  public versionId!: string;
  public tags!: Record<string, string>;
  public metadata!: Record<string, string>;
}

function getFolderNameByPrefix(prefix: string) {
  const parts = prefix.substring(0, prefix.length - 1).split('/');
  const name = parts.length ? parts[parts.length - 1] : '';
  return name;
}