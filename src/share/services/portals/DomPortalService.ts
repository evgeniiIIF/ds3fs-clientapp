import ReactDOM from "react-dom/client";
import { createElement, FC } from "react";
import { IPortalPropsBase } from "./Types";

export abstract class DomPortalService {
  protected static close(dialogId: string) {
    const dialog = document.getElementById(dialogId);
    const container = document.querySelector(".app");
    if (dialog && container) {
      container.removeChild(dialog);
      dialog.remove();
    }
  }

  protected static open<P extends IPortalPropsBase<R>, R = undefined>(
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
}