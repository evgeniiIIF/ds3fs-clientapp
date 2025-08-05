import { ActionCreatorWithoutPayload, ActionCreatorWithPayload } from "@reduxjs/toolkit";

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

export type JWTNotificationType = {
  principalId: number,
  tenantId: string,
  type: string,
  expiresIn: string,
  iat: number
}