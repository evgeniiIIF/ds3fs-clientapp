import { DialogsService } from "@common/dialogs/dialogs.service";
import { BucketFileInfo, BucketTreeFile, BucketTreeFolder } from "@storage/models";
import { ConfirmDeleteObjectsDialog, CreateFolderDialog } from "@storage/components";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { Dispatch, SetStateAction } from "react";
import { MoveFolderDialog } from "@storage/components/MoveFolder/MoveFolderDialog";
import { 
  IConfirmDeleteObjectsDialogProps,
  ICreateFolderDialogProps,
  ICreateFolderDialogResult,
  IDocFullscreenDialogProps,
  ISaveConflictDialogProps,
  IMoveFolderDialogProps,
  IMoveFolderDialogResult,
  IUnsavedChangesDialogProps,
  UnsavedChangesDialogReturn
} from "./storageDialogTypes";
import { DocFullscreenDialog } from "./components/docFullscreenDialog/DocFullscreenDialog";
import { UplaodFileOptionsEnum } from "../uploadFileProxy.service";
import { ShowSaveConflictDialog } from "./components/showSaveConflictDialog/ShowSaveConflictDialog";
import { UnsavedChangesDialog } from "./components/unsavedChangesDialog/UnsavedChangesDialog";

export class StorageDialogService extends DialogsService {
  public static async showDocFullscreenDialog(
    previewUrl: string,
    fileInfo: BucketFileInfo,
    mimeType: string,
    docViewerModel: DocViewerModel,
    content: string | undefined,
    setContent: Dispatch<SetStateAction<string | undefined>>,
  ): Promise<void> {
    const dialogId = "documentsFullscreenDialog";

    docViewerModel.isFullscreen.set(true);
    await DialogsService.open<
      IDocFullscreenDialogProps
    >(
      dialogId,
      DocFullscreenDialog,
      {
        previewUrl,
        fileInfo,
        mimeType,
        docViewerModel,
        content,
        setContent,
      }
    );
    DialogsService.close(dialogId);
    docViewerModel.isFullscreen.set(false);
  }

  public static async showConfirmDeleteObjectsDialog(
    onDelete: () => Promise<void>,
    files: string[],
    folders?: string[],
  ) {
    const dialogId = "confirmDeleteObjectsDialog";
    await this.open<IConfirmDeleteObjectsDialogProps>(
      dialogId,
      ConfirmDeleteObjectsDialog,
      {
        onDelete: onDelete,
        folders: folders,
        files: files,
      }
    );
    this.close(dialogId);
  }

  public static async showCreateFolderDialog(
    selectedFolder: BucketTreeFolder,
    bucketId: string,
    createFolder: (
      folderPrefix: string,
      folders: BucketTreeFolder[],
      files: BucketTreeFile[],
      createdFolder: BucketTreeFolder
    ) => void,
  ): Promise<ICreateFolderDialogResult> {
    const dialogId = "createFolderDialog";
    const data = await this.open<ICreateFolderDialogProps, ICreateFolderDialogResult>(
      dialogId,
      CreateFolderDialog,
      {
        selectedFolder: selectedFolder,
        bucketId: bucketId,
        createFolder: createFolder,
      }
    );
    this.close(dialogId);
    return data;
  }

  public static async showUnsavedChangesDialog(
    handleSave: (option: UplaodFileOptionsEnum) => void
  ): Promise<UnsavedChangesDialogReturn> {
    const dialogId = "unsavedChangesDialog";
    const data = await DialogsService.open<
      IUnsavedChangesDialogProps,
      UnsavedChangesDialogReturn
    >(
      dialogId,
      UnsavedChangesDialog,
      { onSave: handleSave }
    );
    DialogsService.close(dialogId);

    return data;
  }

  public static async showSaveConflictDialog(
    handleSave: (option: UplaodFileOptionsEnum) => void
  ) {
    const dialogId = "saveConflictDialog";
    const data = await DialogsService.open<ISaveConflictDialogProps>(
      dialogId,
      ShowSaveConflictDialog,
      { onSave: handleSave }
    );
    DialogsService.close(dialogId);

    return data;
  }

  public static async showMoveFolderDialog(
    bucketName: string,
    moveFolderPrefix: string
  ): Promise<IMoveFolderDialogResult> {
    const dialogId = "moveFolderDialog";
    const data = await this.open<IMoveFolderDialogProps, IMoveFolderDialogResult>(
      dialogId,
      MoveFolderDialog,
      { 
        bucketName: bucketName,
        moveFolderPrefix: moveFolderPrefix 
      }
    );
    this.close(dialogId);
    return data;
  }
}