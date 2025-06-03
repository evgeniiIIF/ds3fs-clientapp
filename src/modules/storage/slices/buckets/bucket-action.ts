import { createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { Bucket } from "@storage/models/bucket.model";
import { BucketsService } from "@storage/services";

export const loadBuckets = createAsyncThunk("buckets/loadBuckets", async (bucketsService: BucketsService) => bucketsService.getBuckets());
export const setBuckets = createAction<Bucket[]>("buckets/setBuckets");