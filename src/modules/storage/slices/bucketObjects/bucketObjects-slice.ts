import { compareValues, SortDirection } from "@storage/helper/comparison.helper";
import { joinPaths } from "@share/helpers";
import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { addAllSelected, addSelected, changeSort, clearSelected, closeFolder, loadBucketObjects, openFolder, removeSelected } from "./bucketObjects-action";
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

export enum OrderBy {
  name = "name",
  date = "date",
  size = "size",
  prefix = "prefix",
}

interface BucketObjectsSlice {
  bucketTree: BucketFolder;
  selected: TreeItem[];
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
  selected: [],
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

const sortFiles = (a: BucketFile, b: BucketFile, orderBy: OrderBy, order: SortDirection) => {
  switch (orderBy) {
    case OrderBy.name:
      return compareValues(a.name, b.name, order);
    case OrderBy.date:
      return compareValues(a.lastModifiedDate, b.lastModifiedDate, order);
    case OrderBy.size:
      return compareValues(a.size, b.size, order);
    case OrderBy.prefix:
      return compareValues(a.prefix, b.prefix, order);
    default:
      return 0;
  }
};

const sortFolders = (a: BucketFolder, b: BucketFolder, orderBy: OrderBy, order: SortDirection) => {
  switch (orderBy) {
    case OrderBy.name:
      return compareValues(a.name, b.name, order);
    case OrderBy.prefix:
      return compareValues(a.prefix, b.prefix, order);
    default:
      return 0;
  }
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
        (state: BucketObjectsSlice) => state.orderBy,
        (state: BucketObjectsSlice) => state.order,
      ],
      (tree, prefix, orderBy, order) => {
        const currentObject = !prefix ? tree : findFolderByPrefix(tree, prefix);
        if (!currentObject) return;

        return {
          ...currentObject,
          folders: [...currentObject.folders].sort((a, b) => sortFolders(a, b, orderBy, order)),
          files: [...currentObject.files].sort((a, b) => sortFiles(a, b, orderBy, order)),
        } as BucketFolder;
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
    getIsSelected: (state: BucketObjectsSlice, item: TreeItem) => {
      const currentItem = state.selected.find(selectedItem => selectedItem.prefix === item.prefix);
      return currentItem !== undefined;
    },
    getIsAllSelected: createSelector(
      [
        (state: BucketObjectsSlice) => state.selected,
        (_state, items: TreeItem[]) => items
      ],
      (selected, items) => {
        if (selected.length !== items.length) return false;

        const sortSelected = [...selected].sort((a, b) => a.prefix?.localeCompare(b.prefix || "") || 0);
        const sortItems = [...items].sort((a, b) => a.prefix?.localeCompare(b.prefix || "") || 0);

        return sortSelected.some((selectedItem, index) => {
          const payloadItem = sortItems[index];
          return selectedItem.prefix === payloadItem.prefix;
        });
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
          .sort((a, b) => sortFolders(a, b, OrderBy.name, SortDirection.Asc)) ?? [];

        const normalizedFiles: BucketFile[] = files
          .map(file => ({
            ...file,
            type: TreeTypes.file
          }))
          .sort((a, b) => sortFiles(a, b, OrderBy.name, SortDirection.Asc)) ?? [];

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

        state.prefix = prefix;
        state.isRequestRunning = false;
        state.selected = initialState.selected;
      })
      .addCase(loadBucketObjects.rejected, (state, action) => {
        const { prefix = "" } = action.meta.arg;

        if (!prefix) {
          state.isRequestRunning = false;
        } else {
          const targetFolder = findFolderByPrefix(state.bucketTree, prefix);
          if (targetFolder) targetFolder.isLoading = false;
        }
        state.selected = initialState.selected;
      })
      .addCase(changeSort, (state, action) => {
        const { orderBy, order } = action.payload;

        if (order !== undefined) state.order = order;
        if (orderBy !== undefined) state.orderBy = orderBy;
      })
      .addCase(openFolder, (state, action) => {
        const targetFolder = findFolderByPrefix(state.bucketTree, action.payload);
        if (!targetFolder) return;

        state.selected = initialState.selected;
        targetFolder.isOpen = true;
        state.prefix = action.payload;
      })
      .addCase(closeFolder, (state, action) => {
        const folder = action.payload;
        const targetFolder = findFolderByPrefix(state.bucketTree, folder.prefix);
        if (!targetFolder) return;

        state.selected = initialState.selected;
        targetFolder.isOpen = false;
      })
      .addCase(addSelected, (state, action) => {
        const { selected } = state;
        const item = action.payload;
        const isExist = selected.find((selectedItem) => item.prefix === selectedItem.prefix);

        if (!isExist) selected.push(item);
      })
      .addCase(addAllSelected, (state, action) => {
        const items = action.payload;

        state.selected = [
          ...state.selected,
          ...items.filter(item => (
            !state.selected.some(selectedItem => item.prefix === selectedItem.prefix)
          ))
        ];
      })
      .addCase(removeSelected, (state, action) => {
        const item = action.payload;
        state.selected = [...state.selected].filter(selectedItem => item.prefix !== selectedItem.prefix);
      })
      .addCase(clearSelected, (state) => {
        state.selected = initialState.selected;
      });
  }
});

export const {
  getFolders,
  getCurrentObject,
  getBreadcrumbsFolders,
  getIsSelected,
  getIsAllSelected,
} = bucketObjectsSlice.selectors as SliceSelectors<RootState>;