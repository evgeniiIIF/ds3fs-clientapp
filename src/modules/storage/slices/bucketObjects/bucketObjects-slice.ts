import { compareValues, SortDirection } from "@storage/helper/comparison.helper";
import { joinPaths } from "@share/helpers";
import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { authService } from "@core/auth";
import { BucketFileModel, BucketFolderModel } from "@storage/models";
import {
  loadBucketObjects,
  changeSort,
  openFolder,
  closeFolder,
  addSelected,
  addAllSelected,
  removeSelected,
  clearSelected,
  resetObjects,
  toggleDeleteDialog,
  deleteBucketObjects,
  createBucketFolder,
  searchBucketObjects,
  toggleSearchPanel,
  updateSearchParams,
  cancelSearch,
  toggleFilterPanel,
  clearSearch,
  createBucketFile,
  removeBucketObjects,
  moveBucketFolder,
} from "./bucketObjects-action";
import { RootState } from "../store";

export interface BucketFile {
  id: string;
  prefix: string;
  name: string;
  size: number;
  contentType: string;
  lastModifiedDate: Date;
  versionId?: string;
  type?: TreeTypes;
}

export interface BucketFolder {
  id: string;
  prefix: string;
  name: string;
  folders: BucketFolder[];
  files: BucketFile[];
  type?: TreeTypes;
  isOpen?: boolean;
  isLoading?: boolean;
  isLoaded?: boolean;

  /* Атрибуты */
  isDelete?: boolean;
  isRename?: boolean;
  isMove?: boolean;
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

export enum FileSizeType {
  Bytes = 1,
  KB = 1024,
  MB = 1048576,
  GB = 1073741824,
};

export interface ISearchParams {
  searchString?: string;
  extensionFiles?: string[];
  tagNames?: string[];
  fileSizeStart?: number;
  fileSizeEnd?: number;
  fileSizeType?: FileSizeType;
  createdDateStart?: Date;
  createdDateEnd?: Date;
}

export interface BucketObjectsSlice {
  bucketTree: BucketFolder;
  search: {
    isSearch: boolean;
    isOpen: boolean;
    isOpenFilter: boolean;
    params: ISearchParams;
    results: BucketFolder;
  }
  selected: TreeItem[];
  bucketId: string | null;
  prefix: string;
  order: SortDirection;
  orderBy: OrderBy;
  isVersioning: boolean;
  isRootInit: boolean;
  isOpenDeleteDialog: boolean;
  isLoadingDelete: boolean;
  isSuccessCreateFolder?: boolean;
}

export const fileSizeTypeDefault = FileSizeType.KB;

export const initialBucketObjectsState: BucketObjectsSlice = {
  bucketTree: {
    id: "",
    name: "",
    prefix: "",
    folders: [],
    files: [],
    type: TreeTypes.folder,
    isOpen: true,
  },
  search: {
    isSearch: false,
    isOpen: false,
    isOpenFilter: false,
    params: {
      fileSizeType: fileSizeTypeDefault,
    },
    results: {
      id: `search-${Date.now()}`,
      name: "",
      prefix: "",
      folders: [],
      files: [],
      type: TreeTypes.folder,
      isOpen: true,
    }
  },
  selected: [],
  bucketId: null,
  prefix: "",
  order: SortDirection.Asc,
  orderBy: OrderBy.name,
  isVersioning: false,
  isRootInit: false,
  isOpenDeleteDialog: false,
  isLoadingDelete: false,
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

export const mergeTreeItems = <R extends TreeItem>(
  currentItems: R[],
  newItems: R[]
) => {
  const result = (newItems ?? []).map((newItem) => {
    const exist = (currentItems ?? []).find((currentItem) => currentItem.prefix === newItem.prefix);
    return exist ? exist : newItem;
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

const deleteFromTree = (root: BucketFolder, targetPrefix: string): void => {
  // Удаление файлов в текущей папке
  root.files = root.files.filter(file => file.prefix !== targetPrefix);

  // Рекурсивное удаление из подпапок
  for (let i = root.folders.length - 1; i >= 0; i--) {
    const folder = root.folders[i];

    // Если это сама папка которую нужно удалить
    if (folder.prefix === targetPrefix) {
      root.folders.splice(i, 1);
      continue;
    }

    // Иначе рекурсивно проверяем подпапки
    deleteFromTree(folder, targetPrefix);
  }
};

export const getNormalizedFiles = (files: BucketFileModel[]): BucketFile[] => (
  files
    .map(file => ({
      ...file,
      type: TreeTypes.file
    }))
    .sort((a, b) => sortFiles(a, b, OrderBy.name, SortDirection.Asc)) ?? []
);

export const getNormalizedFolders = (folders: BucketFolderModel[]): BucketFolder[] => (
  folders
    .map(folder => {
      return {
        ...folder,
        type: TreeTypes.folder,
        isOpen: false,
        folders: [],
        files: []
      };
    })
    .sort((a, b) => sortFolders(a, b, OrderBy.name, SortDirection.Asc)) ?? []
);

export const getParentPrefix = (prefix: string): string => {
  const folderNames = prefix.split("/").filter(Boolean);
  return `${joinPaths(folderNames.slice(0, folderNames.length - 1), true)}/`;
};

export const recursiveCreateFolder = (parts: string[], currentFolders: BucketFolder[], currentPrefix: string = "") => {
  if (parts.length === 0) return currentFolders;

  const [folderName, ...remainingParts] = parts;
  const newPrefix = joinPaths([currentPrefix, folderName]);

  let folder = currentFolders.find(f => f.name === folderName);
  if (!folder) {
    folder = {
      id: `placeholder-${Date.now()}`,
      name: folderName,
      prefix: newPrefix,
      folders: [],
      files: [],
      type: TreeTypes.folder,
    };
    currentFolders.push(folder);
  }

  folder.folders = recursiveCreateFolder(remainingParts, folder.folders, newPrefix);

  return currentFolders;
};

export const bucketObjectsSlice = createSlice({
  name: "bucketObjects",
  initialState: initialBucketObjectsState,
  reducers: {},
  selectors: {
    getCurrentObject: createSelector(
      [
        (state: BucketObjectsSlice) => state.bucketTree,
        (state: BucketObjectsSlice) => state.prefix,
        (state: BucketObjectsSlice) => state.orderBy,
        (state: BucketObjectsSlice) => state.order,
        (state: BucketObjectsSlice) => state.search,
      ],
      (tree, prefix, orderBy, order, search) => {
        if (search.isSearch) {
          return {
            folders: [...search.results.folders].sort((a, b) => sortFolders(a, b, orderBy, order)),
            files: [...search.results.files].sort((a, b) => sortFiles(a, b, orderBy, order)),
          };
        }

        const currentObject = !prefix ? tree : findFolderByPrefix(tree, prefix);
        if (!currentObject) return;

        return {
          ...currentObject,
          folders: [...currentObject.folders].sort((a, b) => sortFolders(a, b, orderBy, order)),
          files: [...currentObject.files].sort((a, b) => sortFiles(a, b, orderBy, order)),
        } as BucketFolder;
      }
    ),
    getCurrentFolder: createSelector(
      [
        (state: BucketObjectsSlice) => state.bucketTree,
        (state: BucketObjectsSlice) => state.prefix,
      ],
      (tree, prefix) => {
        return !prefix ? tree : findFolderByPrefix(tree, prefix) ?? null;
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
    getSelectedFiles: createSelector(
      [
        (state: BucketObjectsSlice) => state.selected
      ],
      (selected) => selected.filter(item => item.type === TreeTypes.file)
    ),
    getSelectedFolders: createSelector(
      [
        (state: BucketObjectsSlice) => state.selected
      ],
      (selected) => selected.filter(item => item.type === TreeTypes.folder)
    ),
    getSelectedFoldersToDelete: createSelector(
      [
        (state: BucketObjectsSlice) => state.selected
      ],
      (selected) => selected.filter(item => item.type === TreeTypes.folder && (item as BucketFolder).isDelete !== false)
    ),
    getHasFilter: createSelector(
      [(state: BucketObjectsSlice) => state.search.params],
      (params) => {
        for (const [key, value] of Object.entries(params)) {
          if (key === "searchString") continue;
          if (key === "fileSizeType") continue;

          if (value !== undefined) return true;
        };

        return false;
      }
    ),
  },
  extraReducers: (builder) => {
    builder
      /* Load */
      .addCase(loadBucketObjects.pending, (state, action) => {
        const { prefix = "", bucketId } = action.meta.arg;

        /* Обнуление при смене бакета */
        if (state.bucketId !== bucketId) {
          state.bucketTree.files = initialBucketObjectsState.bucketTree.files;
          state.bucketTree.folders = initialBucketObjectsState.bucketTree.folders;
          state.bucketId = bucketId;
        }

        const targetFolder = findFolderByPrefix(state.bucketTree, prefix);
        if (targetFolder) targetFolder.isLoading = true;
      })
      .addCase(loadBucketObjects.fulfilled, (state, action) => {
        const { list, hierarchy } = action.payload;
        const { folders, files, isVersioning, policy } = list;
        const { prefix = "" } = action.meta.arg;

        authService.addObjectPolicy(policy);
        state.selected = initialBucketObjectsState.selected;

        const normalizedFolders = getNormalizedFolders(folders);
        const normalizedFiles = getNormalizedFiles(files);

        /* Помечаем корень как инициализированный */
        if (!prefix) {
          state.bucketTree.id = list.id;
          state.bucketTree.folders = mergeTreeItems(state.bucketTree.folders, normalizedFolders);
          state.bucketTree.files = mergeTreeItems(state.bucketTree.files, normalizedFiles);
          state.isRootInit = true;
          state.bucketTree.isLoading = false;
          state.bucketTree.isLoaded = true;
          state.isVersioning = isVersioning;

          /* Тестовая папка атрибутов (УДАЛИТЬ) */
          state.bucketTree.folders.push({
            id: new Date().toString(),
            prefix: "attrTest/",
            name: "attrTest",
            folders: [],
            files: [],
            type: TreeTypes.folder,
            isOpen: true,
            isLoading: false,
            isLoaded: true,

            /* Атрибуты */
            isDelete: false,
            isRename: true,
            isMove: true,
          });
          return;
        }

        /* Создаем структуру папок если нужно */
        if (prefix && hierarchy) {
          const recursiveCreateFolders = (folders: BucketFolderModel[]) => {
            folders.forEach((newFolder) => {
              const targetFolder = findFolderByPrefix(state.bucketTree, newFolder.prefix);
              if (targetFolder) {
                if (prefix.includes(newFolder.prefix)) {
                  targetFolder.folders = mergeTreeItems<BucketFolder>(
                    targetFolder.folders,
                    getNormalizedFolders(newFolder.folders)
                  );
                }

                if (prefix.includes(targetFolder.prefix)) targetFolder.isOpen = true;
              }

              if (newFolder.folders.length) {
                recursiveCreateFolders(newFolder.folders);
              }
            });
          };

          recursiveCreateFolders(hierarchy.folders);
        }

        /* Находим целевую папку и обновляем ее */
        const targetFolder = findFolderByPrefix(state.bucketTree, prefix);
        if (targetFolder) {
          targetFolder.folders = mergeTreeItems(targetFolder.folders, normalizedFolders);
          targetFolder.files = mergeTreeItems(targetFolder.files, normalizedFiles);
          targetFolder.isLoading = false;
          targetFolder.isLoaded = true;

          /* Удаляем временный ID если был */
          if (targetFolder.id?.startsWith("placeholder-")) {
            targetFolder.id = list.id;
          }
        }
      })
      .addCase(loadBucketObjects.rejected, (state, action) => {
        const { prefix = "" } = action.meta.arg;

        if (!prefix) {
          state.bucketTree.isLoading = false;
          state.bucketTree.isLoaded = false;
        } else {
          const targetFolder = findFolderByPrefix(state.bucketTree, prefix);
          if (!targetFolder) return;
          targetFolder.isLoading = false;
          targetFolder.isLoaded = false;
        }
      })

      /* Folder */
      .addCase(openFolder, (state, action) => {
        const prefix = action.payload;

        /* Создаем структуру папок-заглушек если нужно */
        if (!findFolderByPrefix(state.bucketTree, prefix)) {
          const pathParts = prefix.split("/").filter(Boolean);
          let currentItems = state.bucketTree.folders;

          pathParts.forEach((part, index) => {
            const existingFolder = currentItems.find(item => item.name === part);

            if (!existingFolder) {
              const newFolder: BucketFolder = {
                id: `placeholder-${Date.now()}`,
                name: part,
                prefix: pathParts.slice(0, index + 1).join("/") + "/",
                folders: [],
                files: [],
                type: TreeTypes.folder,
                isOpen: true,
              };
              currentItems.push(newFolder);
              currentItems = newFolder.folders;
            } else {
              existingFolder.isOpen = true;
              currentItems = existingFolder.folders;
            }
          });
        }

        const targetFolder = findFolderByPrefix(state.bucketTree, prefix) as BucketFolder;

        state.selected = initialBucketObjectsState.selected;
        targetFolder.isOpen = true;
        state.prefix = action.payload;
      })
      .addCase(closeFolder, (state, action) => {
        const folder = action.payload;
        const targetFolder = findFolderByPrefix(state.bucketTree, folder.prefix);
        if (!targetFolder) return;

        state.selected = initialBucketObjectsState.selected;
        targetFolder.isOpen = false;
      })
      .addCase(createBucketFolder, (state, action) => {
        const prefix = action.payload.endsWith("/") ? action.payload : `${action.payload}/`;
        recursiveCreateFolder(prefix.split("/").filter(Boolean), state.bucketTree.folders);
      })
      .addCase(moveBucketFolder, (state, action) => {
        const { from, to } = action.payload;
        const fromParentFolder = findFolderByPrefix(state.bucketTree, getParentPrefix(from)) ?? state.bucketTree;
        const fromFolder = findFolderByPrefix(state.bucketTree, from);
        const toFolder = findFolderByPrefix(state.bucketTree, to);

        if (!fromFolder || !toFolder) return;

        const folderName = from.split("/").filter(Boolean).slice(-1)[0];
        const newPrefix = joinPaths([to, folderName]);

        fromParentFolder.folders = [...fromParentFolder.folders].filter(folder => folder.prefix !== from);
        toFolder.folders.push({ ...fromFolder, prefix: newPrefix });
        toFolder.folders.sort((a, b) => sortFolders(a, b, state.orderBy, state.order));
      })

      /* File */
      .addCase(createBucketFile, (state, action) => {
        const file: BucketFile = { ...action.payload, type: TreeTypes.file };
        const targetFolderPrefix = getParentPrefix(file.prefix);
        recursiveCreateFolder(targetFolderPrefix.split("/").filter(Boolean), state.bucketTree.folders);

        const targetFolder = findFolderByPrefix(state.bucketTree, targetFolderPrefix);
        if (!targetFolder) return;
        targetFolder.files.push(file);
      })

      /* Sort */
      .addCase(changeSort, (state, action) => {
        const { orderBy, order } = action.payload;

        if (order !== undefined) state.order = order;
        if (orderBy !== undefined) state.orderBy = orderBy;
      })

      /* Select */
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
        state.selected = initialBucketObjectsState.selected;
      })

      /* Reset */
      .addCase(resetObjects, () => {
        return { ...initialBucketObjectsState };
      })

      /* Delete */
      .addCase(toggleDeleteDialog, (state, action) => {
        state.isOpenDeleteDialog = action.payload;
      })
      .addCase(deleteBucketObjects.pending, (state) => {
        state.isLoadingDelete = true;
      })
      .addCase(deleteBucketObjects.fulfilled, (state, action) => {
        const selectedPrefixes = action.payload;

        state.selected = [...state.selected].filter(item => !selectedPrefixes.find(prefix => prefix === item.prefix));

        selectedPrefixes.forEach(prefix => {
          deleteFromTree(state.bucketTree, prefix);
        });

        state.isOpenDeleteDialog = false;
        state.isLoadingDelete = false;
      })
      .addCase(deleteBucketObjects.rejected, (state) => {
        state.isOpenDeleteDialog = false;
        state.isLoadingDelete = false;
      })
      .addCase(removeBucketObjects, (state, action) => {
        const selectedPrefixes = action.payload;

        state.selected = [...state.selected].filter(item => !selectedPrefixes.find(prefix => prefix === item.prefix));

        selectedPrefixes.forEach(prefix => {
          deleteFromTree(state.bucketTree, prefix);
        });
      })

      /* Search */
      .addCase(toggleSearchPanel, (state, action) => {
        state.search.isOpen = action.payload;
      })
      .addCase(toggleFilterPanel, (state, action) => {
        state.search.isOpenFilter = action.payload;
      })
      .addCase(updateSearchParams, (state, action) => {
        state.search.params = {
          ...state.search.params,
          ...Object.fromEntries(
            Object.entries(action.payload).map(([key, value]) => [
              key,
              value === "" ? undefined : value
            ])
          ),
        };
      })
      .addCase(cancelSearch, (state) => {
        state.search = initialBucketObjectsState.search;
      })
      .addCase(clearSearch, (state) => {
        state.search.params = initialBucketObjectsState.search.params;
      })
      .addCase(searchBucketObjects.pending, (state) => {
        state.search.isSearch = true;
        state.search.results.isLoading = true;
      })
      .addCase(searchBucketObjects.fulfilled, (state, action) => {
        const { response, params } = action.payload;

        state.search.results.files = getNormalizedFiles(response.files);
        state.search.results.folders = getNormalizedFolders(response.folders);
        state.search.params = params;
        state.search.results.isLoading = false;
        state.search.results.isLoaded = true;
        state.search.isOpenFilter = false;
      })
      .addCase(searchBucketObjects.rejected, (state) => {
        state.search.results.isLoading = false;
        state.search.results.isLoaded = false;
        state.search.isOpenFilter = false;
      });
  }
});

export const {
  getFolders,
  getCurrentObject,
  getCurrentFolder,
  getBreadcrumbsFolders,
  getIsSelected,
  getIsAllSelected,
  getSelectedFiles,
  getSelectedFolders,
  getSelectedFoldersToDelete,
  getHasFilter,
} = bucketObjectsSlice.selectors as SliceSelectors<RootState>;