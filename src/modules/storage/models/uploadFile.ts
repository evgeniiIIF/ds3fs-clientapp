export enum UploadFileState {
  Prepare = "Prepare",
  Progress = "Progress",
  Success = "Success",
  Cancel = "Cancel",
  Error = "Error",
}

export interface UploadFile {
  id: string;
  name: string;
  bucketName: string;
  prefix: string;
  objectKey: string;
  state: UploadFileState;
  percents: number;
  error?: string;
  file: File;
  xhr?: XMLHttpRequest;
}
