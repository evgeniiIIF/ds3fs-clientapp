import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { StorageService } from "@storage/services";
import { BucketFolder } from "./bucketObjects-slice";

export const loadBucketObjects = createAsyncThunk("bucketObjects/loadBucketObjects", async (params: {
  storageService: StorageService
  bucketId: string,
  prefix?: string,
}) => {
  const {
    bucketId,
    prefix,
    storageService
  } = params;
  
  return await storageService.listObjects(bucketId, prefix ?? "");
});

export const closeFolder = createAction<BucketFolder>("bucketObjects/closeFolder");