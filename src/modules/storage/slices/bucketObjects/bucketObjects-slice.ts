import { compareValues, SortDirection } from "@storage/helper/comparison.helper";
import { joinPaths } from "@share/helpers";
import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { closeFolder, loadBucketObjects } from "./bucketObjects-action";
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
  isOpen?: boolean;
  isLoading?: boolean
}

export enum TreeTypes {
  folder = "folder",
  file = "file",
}

export type TreeItem = BucketFolder | BucketFile;

enum OrderBy {
  name,
  date,
  size,
  prefix,
}

interface BucketObjectsSlice {
  bucketTree: BucketFolder;
  prefix: string;
  order: SortDirection;
  orderBy: OrderBy;
  isRootInit: boolean;
  isRequestRunning: boolean;
}

const initialState: BucketObjectsSlice = {
  bucketTree: {
    id: `root-${Date.now()}`,
    name: "",
    prefix: "/",
    folders: [],
    files: [],
    type: TreeTypes.folder,
    isOpen: true,
  },
  prefix: "",
  order: SortDirection.Asc,
  orderBy: OrderBy.name,
  isRootInit: false,
  isRequestRunning: false,
};

/* Вспомогательная функция для поиска папки по префиксу */
export const findFolderByPrefix = (items: BucketFolder, prefix: string): BucketFolder | null => {
  if (!prefix) return items;

  const pathParts = prefix.split("/").filter(Boolean);
  let currentItems = { ...items };
  let foundFolder: BucketFolder | null = null;

  for (const part of pathParts) {
    const folder = currentItems.folders.find(
      item => item.name === part
    );

    if (!folder) return null;

    foundFolder = folder;
    currentItems.folders = folder.folders;
  }

  return foundFolder;
};

export const mergeFolders = (
  currentFolders: BucketFolder[],
  newFolders: BucketFolder[]
) => {
  const result = (newFolders ?? []).map((t) => {
    const exist = (currentFolders ?? []).find((f) => f.prefix === t.prefix);
    return exist ? exist : t;
  });
  return result;
};

export const bucketObjectsSlice = createSlice({
  name: "bucketObjects",
  initialState,
  reducers: {},
  selectors: {
    getCurrentObject: createSelector(
      [
        (state: BucketObjectsSlice) => state.bucketTree,
        (state: BucketObjectsSlice) => state.prefix,
      ],
      (tree, prefix) => {
        const currentObject = !prefix ? tree : findFolderByPrefix(tree, prefix);
        return currentObject;
      }
    ),
    getFolders: (state) => state.bucketTree.folders,
    getBreadcrumbsFolders: createSelector(
      [
        (state: BucketObjectsSlice) => state.bucketTree,
        (state: BucketObjectsSlice) => state.prefix
      ],
      (tree, prefix) => {
        const result: BucketFolder[] = [];
        const pathParts = prefix.split("/").filter(Boolean);

        for (let i = pathParts.length; i > 0; i--) {
          const currentFolder = findFolderByPrefix(tree, joinPaths(pathParts.slice(0, i)));
          if (currentFolder === null) continue;

          result.unshift(currentFolder);
        }

        return result;
      }
    ),
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBucketObjects.pending, (state, action) => {
        const { prefix = "" } = action.meta.arg;

        if (!prefix) {
          state.isRequestRunning = true;
        } else {
          const targetFolder = findFolderByPrefix(state.bucketTree, prefix);
          if (targetFolder) targetFolder.isLoading = true;
        }
      })
      .addCase(loadBucketObjects.fulfilled, (state, action) => {
        const { list, hierarchy } = action.payload;
        const { folders, files } = list;
        const { prefix = "" } = action.meta.arg;
        state.prefix = prefix; // Обновляем префикс

        const normalizedFolders: BucketFolder[] = folders
          .map(folder => {
            const oldFolder = findFolderByPrefix(state.bucketTree, folder.prefix);
            return {
              ...folder,
              type: TreeTypes.folder,
              isOpen: oldFolder?.isOpen ?? false,
              folders: oldFolder?.folders.length ? oldFolder.folders : [],
              files: []
            };
          })
          .sort((a, b) => {
            switch (state.orderBy) {
              case OrderBy.name:
                return compareValues(a.name, b.name, state.order);
              case OrderBy.prefix:
                return compareValues(a.prefix, b.prefix, state.order);
              default:
                return 0;
            }
          }) ?? [];

        const normalizedFiles: BucketFile[] = files
          .map(file => ({
            ...file,
            type: TreeTypes.file
          }))
          .sort((a, b) => {
            switch (state.orderBy) {
              case OrderBy.name:
                return compareValues(a.name, b.name, state.order);
              case OrderBy.date:
                return compareValues(a.lastModifiedDate, b.lastModifiedDate, state.order);
              case OrderBy.size:
                return compareValues(a.size, b.size, state.order);
              case OrderBy.prefix:
                return compareValues(a.prefix, b.prefix, state.order);
              default:
                return 0;
            }
          }) ?? [];

        /* Помечаем корень как инициализированный */
        if (!prefix) {
          state.bucketTree.folders = [...normalizedFolders];
          state.bucketTree.files = [...normalizedFiles];
          state.isRootInit = true;
          state.isRequestRunning = false;
          return;
        }

        /* Создаем структуру папок-заглушек если нужно */
        if (prefix && hierarchy) {
          hierarchy.folders.forEach((newFolder) => {
            const targetFolder = findFolderByPrefix(state.bucketTree, newFolder.prefix);

            if (targetFolder) {
              targetFolder.folders = mergeFolders(
                targetFolder.folders,
                newFolder.folders
              );

              targetFolder.isOpen = true;
            }
          });
        }

        /* Находим целевую папку и обновляем ее */
        const targetFolder = findFolderByPrefix(state.bucketTree, prefix);
        if (targetFolder) {
          targetFolder.folders = normalizedFolders;
          targetFolder.files = normalizedFiles;
          targetFolder.isOpen = true;
          targetFolder.isLoading = false;

          /* Удаляем временный ID если был */
          if (targetFolder.id?.startsWith("placeholder-")) {
            targetFolder.id = undefined;
          }
        }

        state.isRequestRunning = false;
      })
      .addCase(loadBucketObjects.rejected, (state, action) => {
        const { prefix = "" } = action.meta.arg;

        if (!prefix) {
          state.isRequestRunning = false;
        } else {
          const targetFolder = findFolderByPrefix(state.bucketTree, prefix);
          if (targetFolder) targetFolder.isLoading = false;
        }
      })
      .addCase(closeFolder, (state, action) => {
        const folder = action.payload;
        const targetFolder = findFolderByPrefix(state.bucketTree, folder.prefix);

        if (!targetFolder) return;

        targetFolder.isOpen = false;
      });
  }
});

export const {
  getFolders,
  getCurrentObject,
  getBreadcrumbsFolders,
} = bucketObjectsSlice.selectors as SliceSelectors<RootState>;