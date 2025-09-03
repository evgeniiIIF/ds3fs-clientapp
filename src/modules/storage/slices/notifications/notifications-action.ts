import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { notificationProxyService } from "@storage/services/notificationProxy.service";
import { NotificationCategories, NotificationConnectEvent, NotificationEvent, NotificationFilterCondition, NotificationQueryResponse, NotificationSorting } from "./notifications-types";

export const getEvents = createAsyncThunk("notification/getEvents", async (params?: {
  pageIndex?: number,
  pageSize?: number,
}) => {
  const pageIndex = params?.pageIndex;
  const pageSize = params?.pageSize;

  const result = await notificationProxyService.getEvents(pageIndex, pageSize);

  return result;
});

export const getSubscriptions = createAsyncThunk("notification/getSubscriptions", async (params?: {
  limit?: number,
  offset?: number,
}) => {
  const limit = params?.limit;
  const offset = params?.offset;

  const result = await notificationProxyService.getSubscriptions(limit, offset);

  return result;
});

export const createSubscription = createAsyncThunk("notification/createSubscription", async (params: {
  objectId: string,
  name: string,
  events: NotificationEvent[],
  category: NotificationCategories,
}) => {
  const {
    objectId,
    name,
    events,
    category,
  } = params;

  const result = await notificationProxyService.createSubscription(objectId, name, events, category);

  return result;
});

export const deleteSubscription = createAsyncThunk("notification/deleteSubscription", async (subscriptionId: number) => {
  const result = await notificationProxyService.deleteSubscription(subscriptionId);
  return result;
});

export const addSubscriptionEvent = createAsyncThunk("notification/addSubscriptionEvent", async (params: {
  subscriptionId: number,
  events: NotificationConnectEvent[]
}) => {
  const {
    subscriptionId,
    events,
  } = params;

  const result = await notificationProxyService.updateSubscription(subscriptionId, { add: events });

  return result;
});

export const removeSubscriptionEvent = createAsyncThunk("notification/removeSubscriptionEvent", async (params: {
  subscriptionId: number,
  eventsId: number[]
}) => {
  const {
    subscriptionId,
    eventsId,
  } = params;

  const result = await notificationProxyService.updateSubscription(subscriptionId, { remove: eventsId });

  return result;
});

export const toggleNotificationPanel = createAction<boolean, "notifications/toggleNotificationPanel">("notifications/toggleNotificationPanel");

export const markAsSeen = createAction<number[], "notifications/markAsSeen">("notifications/markAsSeen");
export const markAsSeenAll = createAction("notifications/markAsSeenAll");
export const loadNextPage = createAction("notifications/loadNextPage");
export const getNextPage = createAction<NotificationQueryResponse, "notifications/getNextPage">("notifications/getNextPage");
export const updateNotifications = createAction<NotificationQueryResponse, "notifications/updateNotifications">("notifications/updateNotifications");

export const changeSort = createAction<NotificationSorting, "notifications/changeSort">("notifications/changeSort");
export const clearSort = createAction("notifications/clearSort");

export const updateFilters = createAction<Array<{key: string, condition: NotificationFilterCondition}>, "notifications/updateFilters">("notifications/updateFilters");
export const deleteFilters = createAction<string[], "notifications/deleteFilter">("notifications/deleteFilter");
export const clearFilters = createAction("notifications/clearFilters");

export const connect = createAction<string, "notifications/connect">("notifications/connect");
export const disconnect = createAction("notifications/disconnect");

export const onConnecting = createAction("notifications/onConnecting");
export const onOpen = createAction("notifications/onOpen");
export const onError = createAction<string, "notifications/onError">("notifications/onError");
export const onClose = createAction("notifications/onClose");
export const onMessage = createAction<{ type: string, response?: unknown }, "notifications/onMessage">("notifications/onMessage");
export const send = createAction<string | ArrayBufferLike | Blob | ArrayBufferView, "notifications/send">("notifications/send");