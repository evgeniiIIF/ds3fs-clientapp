import { createSlice } from "@reduxjs/toolkit";
import { BucketTreeFile, BucketTreeFolder } from "@storage/models";
import { loadBucketObjects } from "./bucketObjects-action";

interface BucketObjectsSlice {
  // bucketTree: BucketTree;
  bucketTree: (object | [])[];
  selectedFolder: BucketTreeFolder | null;
  selectedFolders: BucketTreeFolder[];
  selectedFiles: BucketTreeFile[];
  isDeletingObjects: boolean;
  isOpenCreateFolderDialog: boolean;
  isOpenDeleteObjectsDialog: boolean;
  isOpenDeleteSingleFileDialog: boolean;
  allSelected: boolean;
  searchResults: {
    files: BucketTreeFile[];
    folders: BucketTreeFolder[];
  };
  isChangingDataSource: boolean;
  prefix: string;
  isRootInit: boolean;
  isRequestRunning: boolean;
}

const initialState: BucketObjectsSlice = {
  // bucketTree: {
  //   name: "",
  //   prefix: "",
  //   files: [],
  //   folders: [],
  // },
  // bucketTree: [],
  bucketTree: [
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "name": "1",
      "prefix": "1/",
      "folders": [],
      "files": [],
      "type": "folder"
    },
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "name": "2",
      "prefix": "2/",
      "folders": [],
      "files": [],
      "type": "folder"
    },
    {
      "id": "00000000-0000-0000-0000-000000000000",
      "name": "3312",
      "prefix": "3312/",
      "folders": [],
      "files": [],
      "type": "folder"
    },
    {
      "prefix": "test(1).png",
      "name": "test(1).png",
      "etag": "3e3ce76a45fe3b37cb93847a18468897",
      "size": 2153,
      "format": "image/png",
      "lastModifiedDate": "2025-05-12T13:17:15.83+00:00",
      "versionId": null,
      "id": null,
      "type": "file"
    },
    {
      "prefix": "test123.PNG",
      "name": "test123.PNG",
      "etag": "99863b2867c807e18c8407cb927d90d1",
      "size": 14069,
      "format": "image/png",
      "lastModifiedDate": "2025-05-28T10:14:27.428+00:00",
      "versionId": null,
      "id": null,
      "type": "file"
    }
  ],
  selectedFolder: null,
  selectedFolders: [],
  selectedFiles: [],
  isDeletingObjects: false,
  isOpenCreateFolderDialog: false,
  isOpenDeleteObjectsDialog: false,
  isOpenDeleteSingleFileDialog: false,
  allSelected: false,
  searchResults: {
    files: [],
    folders: [],
  },
  isChangingDataSource: false,
  prefix: "",
  isRootInit: false,
  isRequestRunning: false,
};

export const bucketObjectsSlice = createSlice({
  name: "bucketObjects",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadBucketObjects.pending, (state) => {
        state.isRequestRunning = true;
      })
      .addCase(loadBucketObjects.fulfilled, (state, action) => {
        state.isRequestRunning = false;
        const { files, folders } = action.payload;
        // const { prefix } = action.meta.arg;
        // const prefixArr = prefix.split("/").filter((str) => str.length);

        state.bucketTree = [
          ...state.bucketTree,

          ...folders.map((folder) => {
            const isExist = state.bucketTree
              .filter((item) => (item as { type: string }).type === "folder")
              .find((item) => (item as { prefix: string }).prefix === folder.prefix);
            if (!isExist) {
              return { ...folder, type: "folder" };
            }
          }).filter(item => item !== undefined) as object[],

          ...files.map((file) => {
            const isExist = state.bucketTree
              .filter((item) => (item as { type: string }).type === "file")
              .find((item) => (item as { prefix: string }).prefix === file.prefix);
            if (!isExist) {
              return { ...file, type: "file" };
            }
          }).filter(item => item !== undefined) as object[],
        ];
      })
      .addCase(loadBucketObjects.rejected, (state) => {
        state.isRequestRunning = false;
      });
  }
});