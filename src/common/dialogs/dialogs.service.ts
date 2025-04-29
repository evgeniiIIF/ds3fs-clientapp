/* eslint-disable react/no-deprecated */
import { createElement, FC } from "react";
import ReactDOM from "react-dom/client";
import { BucketFileInfo, BucketTreeFolder } from "@storage/models";
import { IConfirmDeleteObjectsDialogProps, ICreateFolderDialogProps, IDialogPropsBase, IDocFullscreenDialogProps, ISessionExpiredDialogProps, SessionExpiredDialogResult } from "./dialogTypes";
import { SessionExpiredDialog } from "./sessionExpiredDialog/SessionExpiredDialog";
import { DocFullscreenDialog } from "./docFullscreenDialog/DocFullscreenDialog";
import { ConfirmDeleteObjectsDialog } from "./confirmDeleteObjectsDialog/ConfirmDeleteObjectsDialog";
import { CreateFolderDialog } from "./createFolderDialog/CreateFolderDialog";

export class DialogsService {
  private static close(dialogId: string) {
    const dialog = document.getElementById(dialogId);
    const container = document.querySelector(".app");
    if (dialog && container) {      
      container.removeChild(dialog);
      dialog.remove();
    }
  }

  private static open<P extends IDialogPropsBase<R>, R = undefined>(
    dialogId: string,
    Component: FC<P>,
    optionalParams?: Omit<P, "resolve">
  ): Promise<R> {
    return new Promise<R>((resolve) => {
      const props = optionalParams
        ? (Object.assign(optionalParams, { resolve }) as P)
        : ({ resolve } as P);

      const component = (createElement(Component, props));
      const wrapper = document.createElement("div");

      wrapper.setAttribute("id", dialogId);
      const container = document.querySelector(".app");
      const root = ReactDOM.createRoot(
        wrapper as HTMLElement //
      );
      if (container) {
        container.appendChild(wrapper);
        root.render(component);
      }
    });
  }

  public static async showSessionExpiredDialog() {
    const dialogId = "sessionExpiredDialog";
    const data = await DialogsService.open<ISessionExpiredDialogProps, SessionExpiredDialogResult>(dialogId, SessionExpiredDialog);
    DialogsService.close(dialogId);

    return data;
  }
  
  public static async showDocFullscreenDialog(
    previewUrl: string,
    mimeType: string,
    fileInfo: BucketFileInfo,
  ) {
    const dialogId = "documentsFullscreenDialog";
    const data = await DialogsService.open<IDocFullscreenDialogProps>(
      dialogId,
      DocFullscreenDialog,
      { 
        previewUrl: previewUrl,
        mimeType: mimeType,
        fileInfo: fileInfo,
       }
    );
    DialogsService.close(dialogId);

    return data;
  }

  public static async showConfirmDeleteObjectsDialog(
    onDelete: () => Promise<void>,
    files: string[],
    folders?: string[],
  ) {
    const dialogId = "confirmDeleteObjectsDialog";
    await DialogsService.open<IConfirmDeleteObjectsDialogProps>(
      dialogId,
      ConfirmDeleteObjectsDialog,
      { 
        onDelete: onDelete,
        folders: folders,
        files: files,
       }
    );
    DialogsService.close(dialogId);
  }

  public static async showCreateFolderDialog(
    selectedFolder: BucketTreeFolder,
    createFolder: (folderName: string) => void,
  ) {
    const dialogId = "createFolderDialog";
    await DialogsService.open<ICreateFolderDialogProps>(
      dialogId,
      CreateFolderDialog,
      { 
        selectedFolder: selectedFolder,
        createFolder: createFolder,
       }
    );
    DialogsService.close(dialogId);
  }
}