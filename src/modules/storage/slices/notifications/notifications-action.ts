import { createAction } from "@reduxjs/toolkit";

export const toggleNotificationPanel = createAction<boolean, "notifications/toggleNotificationPanel">("notifications/toggleNotificationPanel");

export const connect = createAction<string, "notifications/connect">("notifications/connect");
export const disconnect = createAction("notifications/disconnect");

export const onConnecting = createAction("notifications/onConnecting");
export const onOpen = createAction("notifications/onOpen");
export const onError = createAction<string, "notifications/onError">("notifications/onError");
export const onClose = createAction("notifications/onClose");
export const onMessage = createAction("notifications/onMessage");
export const send = createAction<string | ArrayBufferLike | Blob | ArrayBufferView, "notifications/send">("notifications/send");