import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { BucketTreeFile, BucketTreeFolder } from "@storage/models";
import { loadBucketObjects } from "./bucketObjects-action";
import { RootState } from "../store";

export interface BucketFile {
  prefix: string;
  name: string;
  size: number;
  format: string;
  lastModifiedDate: Date;
  versionId?: string;
  id?: string;
  type?: TreeTypes;
}

export interface BucketFolder {
  id?: string;
  name: string;
  prefix: string;
  folders: BucketFolder[];
  files: BucketFile[];
  type?: TreeTypes;
}

export enum TreeTypes {
  folder = "folder",
  file = "file",
}

export type TreeItem = BucketFolder | BucketFile;

interface BucketObjectsSlice {
  bucketTree: TreeItem[];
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
  bucketTree: [],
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

/* Вспомогательная функция для поиска папки по префиксу */
function findFolderByPrefix(items: TreeItem[], prefix: string): BucketFolder | null {
  if (!prefix) return null;

  const pathParts = prefix.split("/").filter(Boolean);
  let currentItems = items;
  let foundFolder: BucketFolder | null = null;

  for (const part of pathParts) {
    const folder = currentItems.find(
      (item): item is BucketFolder => item.type === TreeTypes.folder && item.name === part
    );

    if (!folder) return null;

    foundFolder = folder;
    currentItems = folder.folders;
  }

  return foundFolder;
}

export const bucketObjectsSlice = createSlice({
  name: "bucketObjects",
  initialState,
  reducers: {},
  selectors: {
    getFolders: createSelector(
      [(state: BucketObjectsSlice) => state.bucketTree],
      (tree): BucketFolder[] => tree.filter((item): item is BucketFolder => item.type === TreeTypes.folder)
    ),
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBucketObjects.pending, (state) => {
        state.isRequestRunning = true;
      })
      .addCase(loadBucketObjects.fulfilled, (state, action) => {
        state.isRequestRunning = false;
        const { folders, files } = action.payload;
        const { prefix } = action.meta.arg;
        state.prefix = prefix ?? ""; // Обновляем префикс

        /* Помечаем корень как инициализированный */
        if (!prefix) {
          state.isRootInit = true;
        }

        /* Создаем структуру папок-заглушек если нужно */
        if (prefix) {
          const pathParts = prefix.split("/").filter(Boolean);
          let currentItems = state.bucketTree;

          pathParts.forEach((part, index) => {
            const existingFolder = currentItems.find(
              (item): item is BucketFolder => item.type === TreeTypes.folder && item.name === part
            );

            if (!existingFolder) {
              const newFolder: BucketFolder = {
                id: `placeholder-${Date.now()}`,
                name: part,
                prefix: pathParts.slice(0, index + 1).join("/") + "/",
                folders: [],
                files: [],
                type: TreeTypes.folder
              };
              currentItems.push(newFolder);
              currentItems = newFolder.folders;
            } else {
              currentItems = existingFolder.folders;
            }
          });
        }

        const normalizedFolders: BucketFolder[] = folders.map(folder => ({
          ...folder,
          type: TreeTypes.folder,
          folders: [],
          files: []
        }));

        const normalizedFiles: BucketFile[] = files.map(file => ({
          ...file,
          type: TreeTypes.file
        }));

        /* Если мы в корневой директории */
        if (!prefix) {
          state.bucketTree = [...normalizedFolders, ...normalizedFiles];
          return;
        }

        /* Находим целевую папку и обновляем ее */
        const targetFolder = findFolderByPrefix(state.bucketTree, prefix);
        if (targetFolder) {
          targetFolder.folders = normalizedFolders;
          targetFolder.files = normalizedFiles;

          /* Удаляем временный ID если был */
          if (targetFolder.id?.startsWith("placeholder-")) {
            targetFolder.id = undefined;
          }
        }
      })
      .addCase(loadBucketObjects.rejected, (state) => {
        state.isRequestRunning = false;
      });
  }
});

export const {
  getFolders
} = bucketObjectsSlice.selectors as SliceSelectors<RootState>;