/* eslint-disable react/no-deprecated */
import { createElement, FC } from "react";
import ReactDOM from "react-dom/client";
import { BucketFileInfo } from "@storage/models";
import { IDialogPropsBase, IDocFullscreenDialogProps, IFolderPermissionDialogProps, ISessionExpiredDialogProps, SessionExpiredDialogResult } from "./dialogTypes";
import { SessionExpiredDialog } from "./sessionExpiredDialog/SessionExpiredDialog";
import { DocFullscreenDialog } from "./docFullscreenDialog/DocFullscreenDialog";
import { FolderPermissionDialog } from "./folderPermissionDialog/FolderPermissionDialog";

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

  public static async showFolderPermissionDialog() {
    const dialogId = "folderPermissionDialog";
    const data = await DialogsService.open<IFolderPermissionDialogProps>( 
      dialogId,
      FolderPermissionDialog,
      { test: true }
    );
    DialogsService.close(dialogId);

    return data;
  }
}