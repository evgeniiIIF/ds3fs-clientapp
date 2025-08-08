import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { getEvents, onClose, onConnecting, onMessage, onOpen, toggleNotificationPanel } from "./notifications-action";
import { NotificationCategory, NotificationEvents } from "./notifications-types";
import { RootState } from "../store";

interface NotificationsSlice {
  isConnecting: boolean;
  isConnected: boolean;
  notifications: [];
  total: number;
  showNotificationPanel: boolean;
  events: { isLoading: boolean; } & NotificationEvents
}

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
        (_state: NotificationsSlice, category: NotificationCategory) => category
      ],
      (items, category) => {
        const res = items.filter(item => item.category === category);
        return res;
      }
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

      .addCase(toggleNotificationPanel, (state, action) => {
        state.showNotificationPanel = action.payload;
      })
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
      });
  }
});

export const {
  getEventsByCategory
} = notificationsSlice.selectors as SliceSelectors<RootState>;