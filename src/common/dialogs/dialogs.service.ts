/* eslint-disable react/no-deprecated */
import { createElement, Dispatch, FC, SetStateAction } from "react";
import ReactDOM from "react-dom/client";
import { BucketFileInfo } from "@storage/models";
import { UplaodFileOptionsEnum } from "@storage/services";
import { DocViewerModel } from "@storage/models/docViewer.model";
import { DocFullscreenDialogReturn, IDialogPropsBase, IDocFullscreenDialogProps, ISaveConflictDialogProps, ISessionExpiredDialogProps, IUnsavedChangesDialogProps, SessionExpiredDialogResult, UnsavedChangesDialogReturn } from "./dialogTypes";
import { SessionExpiredDialog } from "./sessionExpiredDialog/SessionExpiredDialog";
import { DocFullscreenDialog } from "./docFullscreenDialog/DocFullscreenDialog";
import { UnsavedChangesDialog } from "./unsavedChangesDialog/UnsavedChangesDialog";
import { ShowSaveConflictDialog } from "./showSaveConflictDialog/ShowSaveConflictDialog";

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
        wrapper as HTMLElement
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
    fileInfo: BucketFileInfo,
    mimeType: string,
    docViewerModel: DocViewerModel,
    scale: number,
    isEdit: boolean,
    docModify: boolean,
    content: string | undefined,
    setContent: Dispatch<SetStateAction<string | undefined>>,
  ): Promise<DocFullscreenDialogReturn> {
    const dialogId = "documentsFullscreenDialog";
    const data = await DialogsService.open<
      IDocFullscreenDialogProps,
      DocFullscreenDialogReturn
    >(
      dialogId,
      DocFullscreenDialog,
      {
        previewUrl,
        fileInfo,
        mimeType,
        docViewerModel,
        scale,
        isEdit,
        docModify,
        content,
        setContent,
      }
    );
    DialogsService.close(dialogId);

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
}