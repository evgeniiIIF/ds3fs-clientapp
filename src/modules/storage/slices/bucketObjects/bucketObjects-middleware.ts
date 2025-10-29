import { createListenerMiddleware } from "@reduxjs/toolkit";
import { storageService } from "@storage/services";
import { RootState } from "../store";
import { clearSearchResults, deleteBucketObjects, searchBucketObjects, updateSearchParams } from "./bucketObjects-action";
import { getHasFilter } from "./bucketObjects-slice";
import { GlobalModalService } from "@share/services";
import { t } from "i18next";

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
  actionCreator: deleteBucketObjects.fulfilled,
  effect: (action) => {
    if (!action.payload.response.isSuccess) {
      GlobalModalService.showAlertDialog({
        title: t("headers.deletionFailed"),
        subTitle: t("texts.reason", {
          errorMessage: action.payload.response.message ?? t("errors.unknownError"),
        })
      });
    }
  },
});
