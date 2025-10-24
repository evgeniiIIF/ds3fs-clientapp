import { createListenerMiddleware } from "@reduxjs/toolkit";
import { storageService } from "@storage/services";
import { RootState } from "../store";
import { clearSearchResults, searchBucketObjects, updateSearchParams } from "./bucketObjects-action";
import { getHasFilter } from "./bucketObjects-slice";

export const bucketObjectsListenerMiddleware = createListenerMiddleware();

bucketObjectsListenerMiddleware.startListening({
  actionCreator: updateSearchParams,
  effect: async (action, listenerApi) => {
    const { dispatch, getState } = listenerApi;
    const state = getState() as RootState;
    const { bucketId } = state.bucketObjects;
    const hasFilter = getHasFilter(state);

    if (bucketId && (hasFilter || action.payload.searchString)) {
      dispatch(searchBucketObjects({
        bucketName: bucketId,
        search: action.payload,
        storageService,
      }));
    } else {
      dispatch(clearSearchResults());
    }
  },
});