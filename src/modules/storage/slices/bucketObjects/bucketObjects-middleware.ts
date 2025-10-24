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
    const { bucketId, search } = state.bucketObjects;
    const hasFilter = getHasFilter(state);
    const searchParams = {
      ...search.params,
      ...action.payload,
    };

    if (bucketId && (hasFilter || searchParams.searchString)) {
      dispatch(searchBucketObjects({
        bucketName: bucketId,
        search: searchParams,
        storageService,
      }));
    } else {
      dispatch(clearSearchResults());
    }
  },
});