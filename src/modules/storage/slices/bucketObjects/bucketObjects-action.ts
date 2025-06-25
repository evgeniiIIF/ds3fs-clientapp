import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { StorageService } from "@storage/services";
import { SortDirection } from "@storage/helper/comparison.helper";
import { BucketFolder, ISearchParams, OrderBy, TreeItem } from "./bucketObjects-slice";

export const loadBucketObjects = createAsyncThunk("bucketObjects/loadBucketObjects", async (params: {
  storageService: StorageService,
  bucketId: string,
  prefix?: string,
}) => {
  const {
    bucketId,
    prefix = "",
    storageService
  } = params;

  const result = {
    bucketId,
    list: await storageService.listObjects(bucketId, prefix),
    hierarchy: prefix.length ? await storageService.hierarchyObjects(bucketId, prefix) : undefined,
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
  
  return {
    isSuccess: result,
    selectedPrefixes,
  };
});

export const createBucketFolder = createAsyncThunk("bucketObjects/createBucketFolder", async (params: {
  prefix: string,
  bucketName: string
  storageService: StorageService,
}) => {
  const {
    prefix,
    bucketName,
    storageService,
  } = params;

  const result = await storageService.createFolder(bucketName, prefix);
  
  return {
    isSuccess: result,
    prefix,
  };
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

  const result = await storageService.searchObjects(bucketName, search);

  return result;
});

export const updateSearchParams = createAction<ISearchParams>("bucketObjects/updateSearchParams");
export const toggleSearchPanel = createAction<boolean>("bucketObjects/toggleSearchPanel");
export const toggleFilterPanel = createAction<boolean>("bucketObjects/toggleFilterPanel");
export const cancelSearch = createAction("bucketObjects/cancelSearch");
export const clearSearch = createAction("bucketObjects/clearSearch");

export const changeSort = createAction<{ orderBy?: OrderBy, order?: SortDirection }>("bucketObjects/changeSort");
export const resetObjects = createAction("bucketObjects/resetObjects");

export const toggleDeleteDialog = createAction<boolean>("bucketObjects/toggleDeleteDialog");
export const toggleCreateFolderDialog = createAction<boolean>("bucketObjects/toggleCreateFolderDialog");

export const closeFolder = createAction<BucketFolder>("bucketObjects/closeFolder");
export const openFolder = createAction<string>("bucketObjects/openFolder");

export const addSelected = createAction<TreeItem>("bucketObjects/addSelected");
export const addAllSelected = createAction<TreeItem[]>("bucketObjects/addAllSelected");
export const removeSelected = createAction<TreeItem>("bucketObjects/removeSelected");
export const clearSelected = createAction("bucketObjects/clearSelected");