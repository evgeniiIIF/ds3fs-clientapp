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
          return new BucketFileModel(obj.etag, obj.name, obj.size);
        } else if (obj.prefix && String(obj.prefix).lastIndexOf('/') === String(obj.prefix).length - 1) {
          return new BucketFolderModel(String(obj.prefix));
        }
      }
      return null;
    } catch(e) {
      console.log(e);
      return null;
    }
  }
}

export class BucketFileModel extends BucketObjectModel {
  constructor(etag: string, name: string, size: number) {
    super();
    this.etag = etag;
    this.name = name;
    this.size = size;
    this.type = BucketObjectType.File;
  }

  public etag!: string;
  public name!: string;
  public size!: number;
}

export  class BucketFolderModel extends BucketObjectModel {
  constructor(prefix: string) {
    super();
    this.prefix = prefix;
    this.name = prefix.substring(0, this.prefix.length - 1);
    this.type = BucketObjectType.Folder;
  }    
  public prefix!: string;
  public name!: string;    
}