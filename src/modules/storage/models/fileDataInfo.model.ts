export interface FileDataInfo
  extends FileMetadata,
    FileIdentification,
    FileVersionControl {
  userName?: string;
  tags?: Record<string, string>;
}

export interface FileMetadata {
  createDate?: Date;
  lastModifiedDate?: Date;
  size?: number;
  metadata?: Record<string, string>;
}

export interface FileIdentification {
  name?: string;
  fullName?: string;
  etag?: string;
}

export interface FileVersionControl {
  versions?: string[];
  versionId?: string;
}
