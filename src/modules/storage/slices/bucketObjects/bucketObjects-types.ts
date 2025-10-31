
export interface BucketFile {
  id: string;
  prefix: string;
  name: string;
  size: number;
  contentType: string;
  lastModifiedDate: Date;
  versionId?: string;
  type?: TreeTypes;
}

export interface BucketFolder {
  id: string;
  prefix: string;
  name: string;
  folders: BucketFolder[];
  files: BucketFile[];
  allObjectCount?: number;
  type?: TreeTypes;
  isOpen?: boolean;
  isLoading?: boolean;
  isLoaded?: boolean;

  /* Атрибуты */
  isDelete?: boolean;
  isRename?: boolean;
  isMove?: boolean;
}

export enum TreeTypes {
  folder = "folder",
  file = "file"
}

export type TreeItem = BucketFolder | BucketFile;

export enum OrderBy {
  name = "name",
  date = "date",
  size = "size",
  prefix = "prefix"
}

export enum FileSizeType {
  Bytes = 1,
  KB = 1024,
  MB = 1048576,
  GB = 1073741824
}

export interface ISearchParams {
  searchString?: string;
  extensionFiles?: string[];
  tagNames?: string[];
  fileSizeStart?: number;
  fileSizeEnd?: number;
  fileSizeType?: FileSizeType;
  createdDateStart?: Date;
  createdDateEnd?: Date;
  pageNumber: number;
  pageSize: number;
}

export const fileSizeTypeDefault = FileSizeType.KB;
export const pageNumberDefault = 1;
export const pageSizeDefault = 50;

export interface ErrorMessage {
  key: string;
  message: string;
  status: string;
}
