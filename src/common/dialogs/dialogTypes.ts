import { BucketFileInfo, BucketTreeFolder } from "@storage/models";

export interface IDialogPropsBase<T = undefined> {
  resolve: (value?: T | PromiseLike<T>) => void;
}

export type SessionExpiredDialogResult = "login" | "logout";

export type ISessionExpiredDialogProps = IDialogPropsBase<SessionExpiredDialogResult | undefined>;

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

export interface ICreateFolderDialogProps extends IDialogPropsBase {
  selectedFolder: BucketTreeFolder;
  createFolder(folderName: string): void;
};
