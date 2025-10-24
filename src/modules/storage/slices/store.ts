import { combineSlices, configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector, useStore } from "react-redux";
import { bucketSlice } from "./buckets/bucket-slice";
import { bucketObjectsSlice } from "./bucketObjects/bucketObjects-slice";
import { bucketObjectsListenerMiddleware } from "./bucketObjects/bucketObjects-middleware";

const reducer = combineSlices(
  bucketSlice,
  bucketObjectsSlice,
);

export const store = configureStore({
  reducer,
  middleware: getDefaultMiddleware => getDefaultMiddleware().prepend(bucketObjectsListenerMiddleware.middleware)
});

export type AppStore = typeof store;
export type RootState = ReturnType<typeof reducer>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const useAppStore = useStore.withTypes<AppStore>();