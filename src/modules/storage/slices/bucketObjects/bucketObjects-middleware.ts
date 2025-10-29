import { createListenerMiddleware } from "@reduxjs/toolkit";
import { storageService } from "@storage/services";
import { RootState } from "../store";
import { clearDeleteError, clearSearchResults, deleteBucketObjects, searchBucketObjects, setDeleteError, updateSearchParams } from "./bucketObjects-action";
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

bucketObjectsListenerMiddleware.startListening({
  actionCreator: deleteBucketObjects.pending,
  effect: (_, listenerApi) => {
    const { dispatch } = listenerApi;
    dispatch(clearDeleteError());
  },
});

bucketObjectsListenerMiddleware.startListening({
  actionCreator: deleteBucketObjects.fulfilled,
  effect: (action, listenerApi) => {
    const { dispatch } = listenerApi;
    if (!action.payload.response.isSuccess) {
      dispatch(setDeleteError({ message: action.payload.response.message }));
    } else {
      dispatch(clearDeleteError());
    }
  },
});
