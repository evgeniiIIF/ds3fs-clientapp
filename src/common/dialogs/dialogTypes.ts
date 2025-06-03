import { BucketFileInfo } from "@storage/models";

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
export interface IFolderPermissionDialogProps extends IDialogPropsBase {
  test: boolean
}