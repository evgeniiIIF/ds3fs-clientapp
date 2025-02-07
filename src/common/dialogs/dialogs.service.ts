/* eslint-disable react/no-deprecated */
import { createElement, FC } from "react";
import ReactDOM from "react-dom";
import { IDialogPropsBase, ISessionExpiredDialogProps, SessionExpiredDialogResult } from "./dialogTypes";
import { SessionExpiredDialog } from "./sessionExpiredDialog/SessionExpiredDialog";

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

      wrapper.setAttribute("id", dialogId);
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
}