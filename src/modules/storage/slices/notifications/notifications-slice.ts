import { createSlice } from "@reduxjs/toolkit";
import { onClose, onConnecting, onMessage, onOpen, toggleNotificationPanel } from "./notifications-action";

interface NotificationsSlice {
  isConnecting: boolean;
  isConnected: boolean;
  notifications: [];
  total: number;
  showNotificationPanel: boolean;
}

const initialState: NotificationsSlice = {
  isConnecting: false,
  isConnected: false,
  notifications: [],
  total: 0,
  showNotificationPanel: false,
};

export const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {},
  selectors: {},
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
      });
  }
});