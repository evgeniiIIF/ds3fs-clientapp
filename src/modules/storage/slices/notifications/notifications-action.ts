import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { NotificationsService } from "@storage/services/notification.service";

export const getEvents = createAsyncThunk("notification/getEvents", async (params: {
  pageIndex?: number,
  pageSize?: number,
  notificationService: NotificationsService,
}) => {
  const {
    pageIndex,
    pageSize,
    notificationService,
  } = params;

  const result = await notificationService.getEvents(pageIndex, pageSize);

  return result;
});

export const toggleNotificationPanel = createAction<boolean, "notifications/toggleNotificationPanel">("notifications/toggleNotificationPanel");

export const connect = createAction<string, "notifications/connect">("notifications/connect");
export const disconnect = createAction("notifications/disconnect");

export const onConnecting = createAction("notifications/onConnecting");
export const onOpen = createAction("notifications/onOpen");
export const onError = createAction<string, "notifications/onError">("notifications/onError");
export const onClose = createAction("notifications/onClose");
export const onMessage = createAction("notifications/onMessage");
export const send = createAction<string | ArrayBufferLike | Blob | ArrayBufferView, "notifications/send">("notifications/send");