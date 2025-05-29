import { IDialogPropsBase } from "@common/dialogs/dialogTypes";
import { BucketFileInfo, BucketTreeFile, BucketTreeFolder } from "@storage/models";

export interface IDocFullscreenDialogProps extends IDialogPropsBase {
  previewUrl: string;
  mimeType: string;
  fileInfo: BucketFileInfo;
};

export interface IConfirmDeleteObjectsDialogProps extends IDialogPropsBase {
  files: string[];
  onDelete: () => Promise<void>;
  folders?: string[];
};

export interface ICreateFolderDialogResult {
  folderName: string;
  isError: boolean;
};

export interface ICreateFolderDialogProps extends IDialogPropsBase<ICreateFolderDialogResult> {
  selectedFolder: BucketTreeFolder;
  bucketId: string;
  createFolder(folderPrefix: string, folders: BucketTreeFolder[], files: BucketTreeFile[], createdFolder: BucketTreeFolder): void;
};