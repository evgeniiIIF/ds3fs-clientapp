import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { addSubscriptionEvent, updateFilters, clearFilters, createSubscription, deleteFilters, deleteSubscription, getEvents, getNextPage, getSubscriptions, loadNextPage, markAsSeen, markAsSeenAll, onClose, onConnecting, onOpen, removeSubscriptionEvent, send, toggleNotificationPanel, updateNotifications, changeSort, clearSort } from "./notifications-action";
import { Notification, NotificationCategories, NotificationEvents, NotificationFilters, NotificationSorting, Subscribtions } from "./notifications-types";
import { RootState } from "../store";
import { getEventLabelById, getMessageByLang, mergeItemsById, messageTemplateHandler } from "./notification-helper";

interface NotificationsSlice {
  isConnecting: boolean;
  isConnected: boolean;
  notifications: {
    items: Notification[];
    total: number;
    totalUnseen: number;
    totalIgnoreSeenFilter: number;
    totalUnseenWithFilters: number;
    page: number;
    pageLimit: number;
    isPageLoading: boolean;
    isLastPage: boolean;
    filters: NotificationFilters | null;
    sorting: NotificationSorting
  }
  showNotificationPanel: boolean;
  events: { isLoading: boolean; } & NotificationEvents
  subscribtions: Subscribtions;
};

const initialState: NotificationsSlice = {
  isConnecting: false,
  isConnected: false,
  notifications: {
    items: [],
    total: 0,
    totalUnseen: 0,
    totalIgnoreSeenFilter: 0,
    totalUnseenWithFilters: 0,
    page: 1,
    pageLimit: 10,
    isPageLoading: false,
    isLastPage: false,
    filters: null,
    sorting: {
      key: "eventLog.createdAtSource",
      order: "desc",
    }
  },
  showNotificationPanel: false,
  events: {
    items: [],
    hasNextpage: false,
    hasPrevious: false,
    pageIndex: 1,
    pageSize: 500,
    totalCount: 0,
    totalPages: 0,
    isLoading: false,
  },
  subscribtions: {
    items: [],
    total: 0,
  }
};

export const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {},
  selectors: {
    getSortingValue: createSelector(
      [
        (state: NotificationsSlice) => state.notifications.sorting.key,
        (state: NotificationsSlice) => state.notifications.sorting.order,
      ],
      (key, value) => `${key} ${value}`
    ),
    getEventsByCategory: createSelector(
      [
        (state: NotificationsSlice) => state.events.items,
        (_state, category: NotificationCategories) => category
      ],
      (items, category) => items.filter(item => item.categories.includes(category))
    ),
    getSubscriptionByObjectId: createSelector(
      [
        (state: NotificationsSlice) => state.subscribtions.items,
        (_state, objectId: string) => objectId,
      ],
      (items, id) => items.find(item => item.objectId === id)
    ),
    hasUnseen: createSelector(
      [(state: NotificationsSlice) => state.notifications.totalUnseen],
      (totalUnseen) => totalUnseen > 0
    ),
    getNotificationsMesssages: createSelector(
      [(state: NotificationsSlice) => state.notifications.items],
      (notifications) => notifications.map(notification => {
        const message = { ...notification.messages[0] };
        const { changes } = notification.eventLog;
        const category = changes.values.objectType?.after;
        const bucket = changes.values?.bucket?.after;
        const prefix = changes.values?.path?.after;

        return {
          ...messageTemplateHandler(message, category, bucket, prefix),
          id: notification.id,
          createdAt: notification.eventLog.createdAtSource,
          seen: !!notification.seen,
        };
      })
    ),
    getNotifications: createSelector(
      [
        (state: NotificationsSlice) => state.notifications.items,
        (state: NotificationsSlice) => state.events,
        (state: NotificationsSlice) => state.subscribtions,
        (_state, lang: string) => lang,
      ],
      (notifications, events, subscribtions, lang) => notifications.map(n => {
        const { bucket, path, updatedByUserId, updatedByUserName, objectType } = n.eventLog.changes.values;
        const message = getMessageByLang(n.messages, lang);

        return {
          id: n.id,
          message: messageTemplateHandler({ ...message }, objectType?.after, bucket?.after, path?.after),
          event: getEventLabelById(events.items, lang, n.eventLog.event.id),
          author: {
            id: updatedByUserId?.after,
            name: updatedByUserName?.after,
          },
          date: n.eventLog.createdAtSource,
          seen: !!n.seen,
        };
      })
    ),
    getLastNotification: createSelector(
      [(state: NotificationsSlice) => state.notifications.items],
      (items) => items.length ? items.reduce(
        (prev, current) => new Date(prev.eventLog.createdAt) > new Date(current.eventLog.createdAt) ? prev : current
      ) : undefined
    )
  },
  extraReducers: (builder) => {
    builder
      /* WebSocket */
      .addCase(onConnecting, (state) => {
        state.isConnected = false;
        state.isConnecting = true;
      })
      .addCase(onOpen, (state) => {
        state.isConnecting = false;
        state.isConnected = true;
      })
      .addCase(onClose, () => {
        return { ...initialState };
      })
      .addCase(send, (state, action) => {
        if (typeof action.payload !== "string") return;
        const {
          type,
          limit,
        } = JSON.parse(action.payload) as {
          type: string,
          limit?: number,
          offset?: number,
          orderBy?: string
        };

        if (type === "query" && limit !== undefined) state.notifications.pageLimit = limit;
      })

      /* Panel state */
      .addCase(toggleNotificationPanel, (state, action) => {
        state.showNotificationPanel = action.payload;
      })

      /* Events */
      .addCase(getEvents.pending, (state) => {
        state.events.isLoading = true;
      })
      .addCase(getEvents.fulfilled, (state, action) => {
        state.events = {
          ...state.events,
          ...action.payload,
          isLoading: false,
        };
      })
      .addCase(getEvents.rejected, (state) => {
        state.events.isLoading = false;
      })

      /* Subscribtions */
      .addCase(getSubscriptions.fulfilled, (state, action) => {
        state.subscribtions = {
          ...state.subscribtions,
          ...action.payload
        };
      })
      .addCase(createSubscription.fulfilled, (state, action) => {
        state.subscribtions.items = mergeItemsById(state.subscribtions.items, [action.payload]);
      })
      .addCase(deleteSubscription.fulfilled, (state, action) => {
        state.subscribtions.items = [...state.subscribtions.items].filter(item => item.id !== action.meta.arg);
        state.subscribtions.total = state.subscribtions.items.length;
      })
      .addCase(addSubscriptionEvent.fulfilled, (state, action) => {
        const { id, events } = action.payload;
        const currentSubscription = state.subscribtions.items.find(sub => sub.id === id);
        if (!currentSubscription) return;

        currentSubscription.events = mergeItemsById(currentSubscription.events, events);
      })
      .addCase(removeSubscriptionEvent.fulfilled, (state, action) => {
        const { subscriptionId, eventsId } = action.meta.arg;
        const currentSubscription = state.subscribtions.items.find(sub => sub.id === subscriptionId);
        if (!currentSubscription) return;

        currentSubscription.events = [...currentSubscription.events]
          .filter(currentEvent => !eventsId.some(id => id === currentEvent.id));
      })

      /* Notifications */
      .addCase(markAsSeen, (state, action) => {
        const { items, totalUnseen, totalUnseenWithFilters } = state.notifications;
        action.payload.forEach(id => {
          const notification = items.find(n => n.id === id);
          if (!notification) return;
          notification.seen = true;
        });

        state.notifications.totalUnseen = totalUnseen - action.payload.length;
        state.notifications.totalUnseenWithFilters = totalUnseenWithFilters - action.payload.length;
      })
      .addCase(markAsSeenAll, (state) => {
        state.notifications.items = state.notifications.items.map(n => ({ ...n, seen: true }));
        state.notifications.totalUnseen = 0;
        state.notifications.totalUnseenWithFilters = 0;
      })
      .addCase(loadNextPage, (state) => {
        state.notifications.isPageLoading = true;
        state.notifications.page = state.notifications.page + 1;
      })
      .addCase(getNextPage, (state, action) => {
        const { page, pageLimit } = state.notifications;
        const { result, total } = action.payload;

        state.notifications = {
          ...state.notifications,
          ...action.payload,
          isPageLoading: false,
          isLastPage: total <= page * pageLimit,
          items: [...state.notifications.items, ...result],
        };
      })
      .addCase(updateNotifications, (state, action) => {
        const { pageLimit } = state.notifications;

        state.notifications = {
          ...state.notifications,
          ...action.payload,
          items: action.payload.result,
          page: initialState.notifications.page,
          isLastPage: action.payload.total <= initialState.notifications.page * pageLimit,
          isPageLoading: false,
        };
      })
      
      /* Filters */
      .addCase(updateFilters, (state, action) => {
        if (state.notifications.filters === null) state.notifications.filters = {};
        const { filters } = state.notifications;

        action.payload.forEach(({ key, condition }) => {
          filters[key] = condition;
        });
      })
      .addCase(deleteFilters, (state, action) => {
        const { filters } = state.notifications;
        if (filters === null) return;

        action.payload.forEach(key => {
          if (filters[key] !== undefined) delete filters[key];
        });

        if (!Object.keys(filters).length) state.notifications.filters = initialState.notifications.filters;
      })
      .addCase(clearFilters, (state) => {
        state.notifications.filters = initialState.notifications.filters;
      })

      /* Sorting */
      .addCase(changeSort, (state, action) => {
        state.notifications.sorting = action.payload;
      })
      .addCase(clearSort, (state) => {
        state.notifications.sorting = initialState.notifications.sorting;
      });
  }
});

export const {
  getEventsByCategory,
  getSubscriptionByObjectId,
  hasUnseen,
  getNotificationsMesssages,
  getNotifications,
  getSortingValue,
  getLastNotification,
} = notificationsSlice.selectors as SliceSelectors<RootState>;