import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { StorageService } from "@storage/services";
import { SortDirection } from "@storage/helper/comparison.helper";
import { BucketFileModel } from "@storage/models";
import { TreeItem, BucketFolder, ISearchParams, OrderBy, ErrorMessage, DeleteErrorPayload } from "./bucketObjects-types";

/* Async actions */
export const loadBucketObjects = createAsyncThunk("bucketObjects/loadBucketObjects", async (params: {
  prefix?: string,
  bucketId: string,
  storageService: StorageService,
  updateHierarchy?: boolean,
}) => {
  const {
    prefix = "",
    bucketId,
    storageService,
    updateHierarchy = false,
  } = params;

  const result = {
    bucketId,
    list: await storageService.listObjects(bucketId, prefix),
    hierarchy: updateHierarchy && prefix.length ? await storageService.hierarchyObjects(bucketId, prefix) : undefined,
  };

  return result;
});

export const deleteBucketObjects = createAsyncThunk("bucketObjects/deleteBucketObjects", async (params: {
  bucketName: string
  selectedPrefixes: string[],
  storageService: StorageService,
}) => {
  const {
    selectedPrefixes,
    storageService,
    bucketName,
  } = params;

  const result = await storageService.removeObjects(bucketName, selectedPrefixes);

  return {selectedPrefixes, response: result} ;
});

export const renameFolder = createAsyncThunk("bucketObjects/renameFolderById", async (params: {
  bucketName: string
  folderId?: string,
  prefix?: string,
  newFolderName: string,
  storageService: StorageService,
}) => {
  const {
    folderId,
    prefix,
    newFolderName,
    storageService,
    bucketName,
  } = params;

  if (folderId) {
    return await storageService.renameFolderById(bucketName, folderId, newFolderName);
  }

  if (prefix) {
    return await storageService.renameFolderByPrefix(bucketName, prefix, newFolderName);
  }

  throw new Error("renameFolder action expected folderId or prefix params");
});

export const searchBucketObjects = createAsyncThunk("bucketObjects/searchBucketObjects", async (params: {
  bucketName: string,
  search: ISearchParams,
  storageService: StorageService,
}) => {
  const {
    bucketName,
    search,
    storageService,
  } = params;

  const result = {
    response: await storageService.searchObjects(bucketName, search),
    params: search
  };

  return result;
});

/* Search */
export const updateSearchParams = createAction<ISearchParams>("bucketObjects/updateSearchParams");
export const toggleSearchPanel = createAction<boolean>("bucketObjects/toggleSearchPanel");
export const toggleFilterPanel = createAction<boolean>("bucketObjects/toggleFilterPanel");
export const cancelSearch = createAction("bucketObjects/cancelSearch");
export const clearSearch = createAction("bucketObjects/clearSearch");
export const clearSearchResults = createAction("bucketObjects/clearSearchResults");

/* Reset */
export const resetObjects = createAction("bucketObjects/resetObjects");

/* Dialog */
export const toggleDeleteDialog = createAction<boolean>("bucketObjects/toggleDeleteDialog");

/* Bucket objects */
export const createBucketFile = createAction<BucketFileModel>("bucketObjects/createBucketFile");
export const createBucketFolder = createAction<string>("bucketObjects/createBucketFolder");
export const moveBucketFolder = createAction<{ from: string, to: string }>("bucketObjects/moveBucketFolder");
export const removeBucketObjects = createAction<string[]>("bucketObjects/removeBucketObjects");
export const changeSort = createAction<{ orderBy?: OrderBy, order?: SortDirection }>("bucketObjects/changeSort");

/* Fodler */
export const closeFolder = createAction<BucketFolder>("bucketObjects/closeFolder");
export const openFolder = createAction<{prefix: string, isNavigateToPrefix?: boolean}>("bucketObjects/openFolder");

/* Selection */
export const addSelected = createAction<TreeItem>("bucketObjects/addSelected");
export const addAllSelected = createAction<TreeItem[]>("bucketObjects/addAllSelected");
export const removeSelected = createAction<TreeItem>("bucketObjects/removeSelected");
export const clearSelected = createAction("bucketObjects/clearSelected");

/* Errors */
export const setErrorMessage = createAction<ErrorMessage>("bucketObjects/setErrorMessage");
export const clearErrorMessage = createAction("bucketObjects/clearErrorMessage");
export const setDeleteError = createAction<DeleteErrorPayload>("bucketObjects/setDeleteError");
export const clearDeleteError = createAction("bucketObjects/clearDeleteError");
