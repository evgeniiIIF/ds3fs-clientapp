import { createAsyncThunk } from "@reduxjs/toolkit";
import { BucketsService } from "@storage/services";

export const loadBuckets = createAsyncThunk("buckets/loadBuckets", async (bucketsService: BucketsService) => bucketsService.getBuckets());