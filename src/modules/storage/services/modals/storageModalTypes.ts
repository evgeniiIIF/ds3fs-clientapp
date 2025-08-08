import { BucketFileInfo, BucketTreeFolder } from "@storage/models";
import { IPortalPropsBase } from "@share/services";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { Dispatch, SetStateAction } from "react";
import { NotificationEvent } from "@storage/slices/notifications/notifications-types";
import { UplaodFileOptionsEnum } from "../uploadFileProxy.service";

export interface IDocFullscreenDialogProps extends IPortalPropsBase {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  mimeType: string;
  docViewerModel: DocViewerModel;
  content?: string;
  setContent: Dispatch<SetStateAction<string | undefined>>;
};

export interface IConfirmDeleteObjectsDialogProps extends IPortalPropsBase {
  files: string[];
  onDelete: () => Promise<void>;
  folders?: string[];
};

export interface ICreateFolderDialogResult {
  folderName: string;
  folderPrefix?: string;
  isError: boolean;
};

export interface ICreateFolderDialogProps extends IPortalPropsBase<ICreateFolderDialogResult> {
  selectedFolder: BucketTreeFolder;
  bucketId: string;
};

export interface IUnsavedChangesDialogProps extends IPortalPropsBase<UnsavedChangesDialogReturn> {
  onSave: (option: UplaodFileOptionsEnum) => void;
};

export type UnsavedChangesDialogReturn = {
  needCancel: boolean;
  hasChangesSaved: boolean
}

export interface ISaveConflictDialogProps extends IPortalPropsBase {
  onSave: (option: UplaodFileOptionsEnum) => void;
};

export interface IMoveFolderDialogProps  extends IPortalPropsBase<IMoveFolderDialogResult> {
  moveFolderPrefix: string;
  bucketName: string;
};

export interface IMoveFolderDialogResult {
  resultFolderName: string;
  isCompleted: boolean;
};

export interface ISubscribesDialogProps extends IPortalPropsBase {
  events: NotificationEvent[];
}