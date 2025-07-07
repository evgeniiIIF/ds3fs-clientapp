import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { StorageService } from "@storage/services";
import { SortDirection } from "@storage/helper/comparison.helper";
import { BucketFileModel } from "@storage/models";
import { BucketFolder, ISearchParams, OrderBy, TreeItem } from "./bucketObjects-slice";

export const loadBucketObjects = createAsyncThunk("bucketObjects/loadBucketObjects", async (params: {
  prefix?: string,
  bucketId: string,
  storageService: StorageService,
}) => {
  const {
    prefix = "",
    bucketId,
    storageService,
  } = params;

  const result = {
    bucketId,
    list: await storageService.listObjects(bucketId, prefix),
  };

  return result;
});


export const loadHierachy = createAsyncThunk("bucketObjects/loadHierachy", async (params: {
  prefix: string,
  bucketId: string,
  storageService: StorageService,
}) => {
  const {
    prefix,
    bucketId,
    storageService,
  } = params;

  const result = await storageService.hierarchyObjects(bucketId, prefix);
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

export const updateSearchParams = createAction<ISearchParams>("bucketObjects/updateSearchParams");
export const toggleSearchPanel = createAction<boolean>("bucketObjects/toggleSearchPanel");
export const toggleFilterPanel = createAction<boolean>("bucketObjects/toggleFilterPanel");
export const cancelSearch = createAction("bucketObjects/cancelSearch");
export const clearSearch = createAction("bucketObjects/clearSearch");

export const changeSort = createAction<{ orderBy?: OrderBy, order?: SortDirection }>("bucketObjects/changeSort");
export const resetObjects = createAction("bucketObjects/resetObjects");

export const toggleDeleteDialog = createAction<boolean>("bucketObjects/toggleDeleteDialog");

export const createBucketFile = createAction<BucketFileModel>("bucketObjects/createBucketFile");
export const createBucketFolder = createAction<string>("bucketObjects/createBucketFolder");
export const moveBucketFolder = createAction<{from: string, to: string}>("bucketObjects/moveBucketFolder");
export const removeBucketObjects = createAction<string[]>("bucketObjects/removeBucketObjects");

export const closeFolder = createAction<BucketFolder>("bucketObjects/closeFolder");
export const openFolder = createAction<string>("bucketObjects/openFolder");

export const addSelected = createAction<TreeItem>("bucketObjects/addSelected");
export const addAllSelected = createAction<TreeItem[]>("bucketObjects/addAllSelected");
export const removeSelected = createAction<TreeItem>("bucketObjects/removeSelected");
export const clearSelected = createAction("bucketObjects/clearSelected");