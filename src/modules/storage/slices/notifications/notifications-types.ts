import { ActionCreatorWithoutPayload, ActionCreatorWithPayload } from "@reduxjs/toolkit";
import { onConnecting, onOpen, onError, onClose, onMessage, connect, disconnect, send } from "./notifications-action";

export type NotificationsActionsTypes =
  | ReturnType<typeof connect>
  | ReturnType<typeof disconnect>
  | ReturnType<typeof onConnecting>
  | ReturnType<typeof onOpen>
  | ReturnType<typeof onError>
  | ReturnType<typeof onClose>
  | ReturnType<typeof onMessage>
  | ReturnType<typeof send>;

export type WsActions<R> = {
  connect: ActionCreatorWithPayload<string>;
  disconnect: ActionCreatorWithoutPayload;
  onConnecting?: ActionCreatorWithoutPayload;
  onOpen?: ActionCreatorWithoutPayload;
  onClose?: ActionCreatorWithoutPayload;
  onError: ActionCreatorWithPayload<string>;
  onMessage: ActionCreatorWithPayload<R>;
  send: ActionCreatorWithPayload<string | ArrayBufferLike | Blob | ArrayBufferView>;
};