import { createElement, FC } from "react";
import ReactDOM from "react-dom/client";
import { IDialogPropsBase, ISessionExpiredDialogProps, SessionExpiredDialogResult } from "./dialogTypes";
import { SessionExpiredDialog } from "./sessionExpiredDialog/SessionExpiredDialog";

export abstract class DialogsService {
  protected static close(dialogId: string) {
    const dialog = document.getElementById(dialogId);
    const container = document.querySelector(".app");
    if (dialog && container) {      
      container.removeChild(dialog);
      dialog.remove();
    }
  }

  protected static open<P extends IDialogPropsBase<R>, R = undefined>(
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
    const data = await this.open<ISessionExpiredDialogProps, SessionExpiredDialogResult>(dialogId, SessionExpiredDialog);
    this.close(dialogId);

    return data;
  }
}