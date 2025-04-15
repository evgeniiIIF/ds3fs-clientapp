/* eslint-disable react/no-deprecated */
import { createElement, FC } from "react";
import ReactDOM from "react-dom";
import { BucketFileInfo } from "@storage/models";
import { IDialogPropsBase, IDocFullscreenDialogProps, ISessionExpiredDialogProps, SessionExpiredDialogResult } from "./dialogTypes";
import { SessionExpiredDialog } from "./sessionExpiredDialog/SessionExpiredDialog";
import { DocFullscreenDialog } from "./docFullscreenDialog/DocFullscreenDialog";
import { settingsService } from "@share/services";

export class DialogsService {
  private static close(dialogId: string) {
    const dialog = document.getElementById(dialogId);
    if (dialog) {      
      ReactDOM.unmountComponentAtNode(dialog);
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
      const isDark = settingsService.isDark;

      wrapper.setAttribute("id", dialogId);
      wrapper.className = `Theme ${isDark ? "Theme_color_UIDark" : "Theme_color_UIDefault"} Theme_control_UI Theme_font_UI Theme_size_UI Theme_space_UI Theme_shadow_UI Sidebar Sidebar_position_right`
      document.body.appendChild(wrapper);
      ReactDOM.render(component, wrapper);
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
}