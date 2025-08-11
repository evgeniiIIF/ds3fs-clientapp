import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { notificationService } from "@storage/services/notification.service";
import { NotificationEvent } from "./notifications-types";

export const getEvents = createAsyncThunk("notification/getEvents", async (params?: {
  pageIndex?: number,
  pageSize?: number,
}) => {
  const pageIndex = params?.pageIndex;
  const pageSize = params?.pageSize;

  const result = await notificationService.getEvents(pageIndex, pageSize);

  return result;
});

export const getSubscriptions = createAsyncThunk("notification/getSubscriptions", async (params?: {
  limit?: number,
  offset?: number,
}) => {
  const limit = params?.limit;
  const offset = params?.offset;

  const result = await notificationService.getSubscriptions(limit, offset);

  return result;
});

export const createSubscriptions = createAsyncThunk("notification/createSubscriptions", async (params: {
  objectId: string,
  name: string,
  events: NotificationEvent[]
}) => {
  const {
    objectId,
    name,
    events,
  } = params;

  const result = await notificationService.createSubscriptions(objectId, name, events);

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