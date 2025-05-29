import { DialogsService } from "@common/dialogs/dialogs.service";
import { BucketFileInfo, BucketTreeFile, BucketTreeFolder } from "@storage/models";
import { ConfirmDeleteObjectsDialog, CreateFolderDialog } from "@storage/components";
import { IConfirmDeleteObjectsDialogProps, ICreateFolderDialogProps, ICreateFolderDialogResult, IDocFullscreenDialogProps } from "./storageDialogTypes";
import { DocFullscreenDialog } from "./components/docFullscreenDialog/DocFullscreenDialog";

export class StorageDialogService extends DialogsService {
  public static async showDocFullscreenDialog(
    previewUrl: string,
    mimeType: string,
    fileInfo: BucketFileInfo,
  ) {
    const dialogId = "documentsFullscreenDialog";
    const data = await this.open<IDocFullscreenDialogProps>(
      dialogId,
      DocFullscreenDialog,
      { 
        previewUrl: previewUrl,
        mimeType: mimeType,
        fileInfo: fileInfo,
       }
    );
    this.close(dialogId);

    return data;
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
}