import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { getEvents, getSubscriptions, onClose, onConnecting, onMessage, onOpen, toggleNotificationPanel } from "./notifications-action";
import { NotificationCategory, NotificationEvents, Subscribtions } from "./notifications-types";
import { RootState } from "../store";

interface NotificationsSlice {
  isConnecting: boolean;
  isConnected: boolean;
  notifications: [];
  total: number;
  showNotificationPanel: boolean;
  events: { isLoading: boolean; } & NotificationEvents
  subscribtions: Subscribtions;
};

const initialState: NotificationsSlice = {
  isConnecting: false,
  isConnected: false,
  notifications: [],
  total: 0,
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
      .addCase(onMessage, (state, action) => {
        if (action.payload === undefined) return;
        const { type, response } = action.payload as { type: string; response: { total: number, items: [] } };

        switch (type) {
          case "query":
            state.notifications = response.items;
            state.total = response.total;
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
      });
  }
});

export const {
  getEventsByCategory,
  getSubscriptionByObjectId,
} = notificationsSlice.selectors as SliceSelectors<RootState>;