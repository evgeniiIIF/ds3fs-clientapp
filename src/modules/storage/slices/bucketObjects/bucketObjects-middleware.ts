import { createListenerMiddleware } from "@reduxjs/toolkit";
import { objectsExplorerService, storageService } from "@storage/services";
import { t } from "i18next";
import { GlobalModalService } from "@share/services";
import { RootState } from "../store";
import { clearSearchResults, deleteBucketObjects, loadBucketObjects, searchBucketObjects, updateSearchParams } from "./bucketObjects-action";
import { getHasFilter } from "./bucketObjects-slice";
import { findFolderByPrefix } from "./bucketObjects-helpers";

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

bucketObjectsListenerMiddleware.startListening({
  actionCreator: loadBucketObjects.pending,
  effect: async () => {
    const currentFolder = objectsExplorerService.selectedSingleFolder.get();

    if (currentFolder !== undefined) {
      objectsExplorerService.selectedSingleFolder.set({ ...currentFolder, isLoading: true });
    }
  },
});

bucketObjectsListenerMiddleware.startListening({
  actionCreator: loadBucketObjects.fulfilled,
  effect: async (action, listenerApi) => {
    const { prefix = "" } = action.meta.arg;
    const state = listenerApi.getState() as RootState;
    const targetFolder = findFolderByPrefix(state.bucketObjects.bucketTree, prefix);

    if (targetFolder !== null) {
      objectsExplorerService.selectedSingleFolder.set(targetFolder);
    }
  },
});

bucketObjectsListenerMiddleware.startListening({
  actionCreator: loadBucketObjects.rejected,
  effect: async () => {
    const currentFolder = objectsExplorerService.selectedSingleFolder.get();

    if (currentFolder !== undefined) {
      objectsExplorerService.selectedSingleFolder.set({ ...currentFolder, isLoading: false });
    }
  },
});
