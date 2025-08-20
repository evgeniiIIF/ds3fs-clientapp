import { PolicyModel } from "@share/policy/model";
import { TagModel } from "./tag.model";

export class BucketContainer {
  public id!: string;
  public folderId!: string;
  public folders!: BucketFolderModel[];
  public files!: BucketFileModel[];
  public isPseudo!: boolean;
  public isThereMore!: boolean;
  public isVersioning!: boolean;
  public policy!: PolicyModel;
  public allObjectCount!: number;
}

export class BucketFolderModel {
  public id!: string;
  public prefix!: string;
  public name!: string;
  public folders!: BucketFolderModel[];
}

export class BucketFileModel {
  public id!: string;
  public name!: string;
  public prefix!: string;
  public size!: number;
  public contentType!: string;
  public lastModifiedDate!: Date;
  public userName?: string;
}

export class BucketFileInfo {
  public id!: string;
  public bucket!: string;
  public name!: string;
  public lastModifiedDate!: Date;
  public prefix!: string;
  public size!: number;
  public fileVersionId!: string;
  public tags!: TagModel[];
  public userName!: string;
  public createDate!: Date;
  public contentType!: string;
  public extension!: string;
  public policy!: PolicyModel;
}

export class BucketFileVersionInfo {
  public id!: string;
  public name!: string;
  public lastModifiedDate!: Date;
  public prefix!: string;
  public size!: number;
  public fileId!: string;
  public createDate!: Date;
  public contentType!: string;
  public extension!: string;
  public userName!: string;
}
