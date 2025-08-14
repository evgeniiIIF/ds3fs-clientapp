import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { addSubscriptionEvent, createSubscription, deleteSubscription, getEvents, getSubscriptions, markAsSeen, onClose, onConnecting, onMessage, onOpen, removeSubscriptionEvent, toggleNotificationPanel } from "./notifications-action";
import { Notification, NotificationCategory, NotificationEvents, Subscribtions } from "./notifications-types";
import { RootState } from "../store";
import { mergeItemsById } from "./notification-helper";

interface NotificationsSlice {
  isConnecting: boolean;
  isConnected: boolean;
  notifications: Notification[];
  total: number;
  totalUnseen: number;
  showNotificationPanel: boolean;
  events: { isLoading: boolean; } & NotificationEvents
  subscribtions: Subscribtions;
};

const initialState: NotificationsSlice = {
  isConnecting: false,
  isConnected: false,
  notifications: [],
  total: 0,
  totalUnseen: 0,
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
    getEventsByCategory: createSelector(
      [
        (state: NotificationsSlice) => state.events.items,
        (_state, category: NotificationCategory) => category
      ],
      (items, category) => items.filter(item => item.category === category)
    ),
    getSubscriptionByObjectId: createSelector(
      [
        (state: NotificationsSlice) => state.subscribtions.items,
        (_state, objectId: string) => objectId,
      ],
      (items, id) => items.find(item => item.objectId === id)
    ),
    hasUnseen: createSelector(
      [(state: NotificationsSlice) => state.totalUnseen],
      (totalUnseen) => totalUnseen > 0
    ),
    getNotificationsMesssages: createSelector(
      [(state: NotificationsSlice) => state.notifications],
      (notifications) => notifications.map(notification => ({
        ...notification.messages[0],
        id: notification.id,
        createdAt: notification.eventLog.createdAt,
        seen: !!notification.seen,
      }))
    ),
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
      .addCase(onMessage, (state, action) => {
        if (action.payload === undefined) return;
        const { type, response } = action.payload as {
          type: string;
          response: {
            items: Notification[];
            total: number;
            totalUnseen: number;
          }
        };

        switch (type) {
          case "query":
            state.notifications = response.items;
            state.total = response.total;
            state.totalUnseen = response.totalUnseen;
            break;

          default:
            break;
        }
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
        action.payload.forEach(id => {
          const notification = state.notifications.find(n => n.id === id);
          if (!notification) return;
          notification.seen = true;
        });

        state.totalUnseen = state.totalUnseen - action.payload.length;
      });
  }
});

export const {
  getEventsByCategory,
  getSubscriptionByObjectId,
  hasUnseen,
  getNotificationsMesssages,
} = notificationsSlice.selectors as SliceSelectors<RootState>;