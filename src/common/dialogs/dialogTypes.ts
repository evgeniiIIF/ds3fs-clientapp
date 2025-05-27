import { BucketFileInfo } from "@storage/models";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { UplaodFileOptionsEnum } from "@storage/services";
import { Dispatch, SetStateAction } from "react";

export interface IDialogPropsBase<T = undefined> {
  resolve: (value?: T | PromiseLike<T>) => void;
}

export type SessionExpiredDialogResult = "login" | "logout";

export type ISessionExpiredDialogProps = IDialogPropsBase<SessionExpiredDialogResult | undefined>;

export interface IDocFullscreenDialogProps extends IDialogPropsBase<DocFullscreenDialogReturn> {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  mimeType: string;
  docViewerModel: DocViewerModel;
  scale: number;
  isEdit: boolean;
  docModify: boolean;
  content?: string;
  setContent: Dispatch<SetStateAction<string | undefined>>;
};

export type DocFullscreenDialogReturn = {
  textContent: string;
}

export interface IUnsavedChangesDialogProps extends IDialogPropsBase<UnsavedChangesDialogReturn> {
  onSave: (option: UplaodFileOptionsEnum) => void;
};

export type UnsavedChangesDialogReturn = {
  needCancel: boolean;
  hasChangesSaved: boolean
}

export interface ISaveConflictDialogProps extends IDialogPropsBase {
  onSave: (option: UplaodFileOptionsEnum) => void;
};

