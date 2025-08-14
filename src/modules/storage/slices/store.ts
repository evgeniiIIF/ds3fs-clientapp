import { combineSlices, configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector, useStore } from "react-redux";
import { bucketSlice } from "./buckets/bucket-slice";
import { bucketObjectsSlice } from "./bucketObjects/bucketObjects-slice";
import { notificationsSlice } from "./notifications/notifications-slice";
import { notificationMiddleware, notificationSocketMiddleWare } from "./notifications/notification-middleware";

const reducer = combineSlices(
  bucketSlice,
  bucketObjectsSlice,
  notificationsSlice,
);

export const store = configureStore({
  reducer,
  middleware: getDefaultMiddleware => getDefaultMiddleware()
    .concat(notificationSocketMiddleWare)
    .concat(notificationMiddleware)
});

export type AppStore = typeof store;
export type RootState = ReturnType<typeof reducer>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const useAppStore = useStore.withTypes<AppStore>();