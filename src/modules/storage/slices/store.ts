import { combineSlices, configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector, useStore } from "react-redux";
import { socketMiddleware } from "@storage/services/middleware/socket.middleware";
import { bucketSlice } from "./buckets/bucket-slice";
import { bucketObjectsSlice } from "./bucketObjects/bucketObjects-slice";
import { connect, disconnect, onConnecting, onOpen, onError, onClose, onMessage, send } from "./notifications/notifications-action";
import { notificationsSlice } from "./notifications/notifications-slice";

const reducer = combineSlices(
  bucketSlice,
  bucketObjectsSlice,
  notificationsSlice,
);

const notificationMiddleWare = socketMiddleware({
  connect,
  disconnect,
  onConnecting,
  onOpen,
  onError,
  onClose,
  onMessage,
  send,
});

export const store = configureStore({
  reducer,
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(notificationMiddleWare)
});

export type AppStore = typeof store;
export type RootState = ReturnType<typeof reducer>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const useAppStore = useStore.withTypes<AppStore>();