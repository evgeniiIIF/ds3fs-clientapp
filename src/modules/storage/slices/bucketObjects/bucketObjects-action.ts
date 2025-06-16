import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { StorageService } from "@storage/services";
import { BucketFolder } from "./bucketObjects-slice";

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
    list: await storageService.listObjects(bucketId, prefix),
    hierarchy: prefix.length ? await storageService.hierarchyObjects(bucketId, prefix) : undefined,
  };

  return result;
});

export const closeFolder = createAction<BucketFolder>("bucketObjects/closeFolder");