import { IDialogPropsBase } from "@common/dialogs/dialogTypes";
import { BucketFileInfo, BucketTreeFile, BucketTreeFolder } from "@storage/models";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { Dispatch, SetStateAction } from "react";
import { UplaodFileOptionsEnum } from "../uploadFileProxy.service";

export interface IDocFullscreenDialogProps extends IDialogPropsBase {
  previewUrl: string;
  fileInfo: BucketFileInfo;
  mimeType: string;
  docViewerModel: DocViewerModel;
  content?: string;
  setContent: Dispatch<SetStateAction<string | undefined>>;
};

export interface IConfirmDeleteObjectsDialogProps extends IDialogPropsBase {
  files: string[];
  onDelete: () => Promise<void>;
  folders?: string[];
};

export interface ICreateFolderDialogResult {
  folderName: string;
  folderPrefix?: string;
  isError: boolean;
};

export interface ICreateFolderDialogProps extends IDialogPropsBase<ICreateFolderDialogResult> {
  selectedFolder: BucketTreeFolder;
  bucketId: string;
  createFolder(folderPrefix: string, folders: BucketTreeFolder[], files: BucketTreeFile[], createdFolder: BucketTreeFolder): void;
};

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

export interface IMoveFolderDialogProps  extends IDialogPropsBase<IMoveFolderDialogResult> {
  moveFolderPrefix: string;
  bucketName: string;
};

export interface IMoveFolderDialogResult {
  resultFolderName: string;
  isCompleted: boolean;
};