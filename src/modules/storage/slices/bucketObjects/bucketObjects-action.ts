import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { StorageService } from "@storage/services";
import { SortDirection } from "@storage/helper/comparison.helper";
import { BucketFolder, OrderBy, TreeItem } from "./bucketObjects-slice";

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

export const changeSort = createAction<{ orderBy?: OrderBy, order?: SortDirection }>("bucketObjects/changeSort");

export const closeFolder = createAction<BucketFolder>("bucketObjects/closeFolder");
export const openFolder = createAction<string>("bucketObjects/openFolder");

export const addSelected = createAction<TreeItem>("bucketObjects/addSelected");
export const addAllSelected = createAction<TreeItem[]>("bucketObjects/addAllSelected");
export const removeSelected = createAction<TreeItem>("bucketObjects/removeSelected");
export const clearSelected = createAction("bucketObjects/clearSelected");