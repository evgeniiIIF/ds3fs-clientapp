import { createSlice } from "@reduxjs/toolkit";
import { Bucket } from "@storage/models/bucket.model";
import { loadBuckets, setBuckets } from "./bucket-action";

interface BucketSlice {
  items: Bucket[];
  loading: boolean;
}

const initialState: BucketSlice = {
  items: [],
  loading: false,
};

export const bucketSlice = createSlice({
  name: "buckets",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(setBuckets, (state, action) => {
        state.items = action.payload;
      })
      .addCase(loadBuckets.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadBuckets.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(loadBuckets.rejected, (state) => {
        state.loading = false;
      });
  }
});