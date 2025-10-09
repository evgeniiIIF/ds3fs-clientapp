import { SortDirection } from "@storage/helper/comparison.helper";
import { joinPaths } from "@share/helpers";
import { ObjectType } from "@share/policy/model";
import { createSelector, createSlice, SliceSelectors } from "@reduxjs/toolkit";
import { authService } from "@core/auth";
import { BucketFolderModel } from "@storage/models";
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
  setErrorMessage,
  clearErrorMessage,
  renameFolderById,
  renameFolderByPrefix,
} from "./bucketObjects-action";
import { RootState } from "../store";
import { BucketFile, BucketFolder, ErrorMessage, fileSizeTypeDefault, ISearchParams, OrderBy, TreeItem, TreeTypes } from "./bucketObjects-types";
import { deleteFromTree, findFolderById, findFolderByPrefix, getNormalizedFiles, getNormalizedFolders, getParentPrefix, mergeTreeItems, recursiveCreateFolder, sortFiles, sortFolders } from "./bucketObjects-helpers";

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
  error: ErrorMessage | null;
}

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
  error: null,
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
            isLoading: search.results.isLoading,
          };
        }

        const currentObject = !prefix ? tree : findFolderByPrefix(tree, prefix);
        if (!currentObject) return;

        return {
          ...currentObject,
          folders: [...currentObject.folders].sort((a, b) => sortFolders(a, b, orderBy, order)),
          files: [...currentObject.files].sort((a, b) => sortFiles(a, b, orderBy, order)),
        };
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
    getSelectedToDelete: createSelector(
      [
        (state: BucketObjectsSlice) => state.selected
      ],
      (selected) => [
        ...selected.filter(item => item.type === TreeTypes.folder && (item as BucketFolder).isDelete !== false),
        ...selected.filter(item => item.type === TreeTypes.file),
      ]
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

        authService.addObjectPolicy(policy, ObjectType.Folder);
        state.selected = initialBucketObjectsState.selected;

        const normalizedFolders = getNormalizedFolders(folders ?? []);
        const normalizedFiles = getNormalizedFiles(files ?? []);

        /* Помечаем корень как инициализированный */
        if (!prefix) {
          state.bucketTree.id = list.id;
          state.bucketTree.folders = mergeTreeItems(state.bucketTree.folders, normalizedFolders);
          state.bucketTree.files = mergeTreeItems(state.bucketTree.files, normalizedFiles);
          state.isRootInit = true;
          state.bucketTree.isLoading = false;
          state.bucketTree.isLoaded = true;
          state.isVersioning = isVersioning;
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
            targetFolder.id = list.folderId ?? list.id;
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
        recursiveCreateFolder(prefix.split("/").filter(Boolean), state.bucketTree.folders, "", state.orderBy, state.order);
      })
      .addCase(moveBucketFolder, (state, action) => {
        const { from, to } = action.payload;
        const fromParentFolder = findFolderByPrefix(state.bucketTree, getParentPrefix(from)) ?? state.bucketTree;
        const fromFolder = findFolderByPrefix(state.bucketTree, from);
        const toFolder = findFolderByPrefix(state.bucketTree, to);

        if (!fromFolder || !toFolder) return;

        const folderName = from.split("/").filter(Boolean).slice(-1)[0];
        const newPrefix = joinPaths([to, folderName]);

        fromFolder.folders = [];
        fromFolder.files = [];
        fromFolder.isLoaded = false;
        fromFolder.isOpen = false;

        fromParentFolder.folders = [...fromParentFolder.folders].filter(folder => folder.prefix !== from);
        toFolder.folders.push({ ...fromFolder, prefix: newPrefix });
        toFolder.folders.sort((a, b) => sortFolders(a, b, state.orderBy, state.order));
      })
      .addCase(renameFolderById.pending, (state, action) => {
        const { folderId } = action.meta.arg;
        const targetFolder = findFolderById(state.bucketTree, folderId);
        
        if (!targetFolder) return;
        targetFolder.isLoading = true;

        const parentFolder = findFolderByPrefix(state.bucketTree, getParentPrefix(targetFolder.prefix));
        if (parentFolder) {
          parentFolder.isLoading = true;
        }
      })
      .addCase(renameFolderById.fulfilled, (state, action) => {
        const { id: folderId, name: newFolderName, prefix: newFolderPrefix } = action.payload;
        const targetFolder = findFolderById(state.bucketTree, folderId);

        if (!targetFolder) return;

        targetFolder.name = newFolderName;
        targetFolder.prefix = newFolderPrefix;
        targetFolder.isLoading = false;
        targetFolder.isLoaded = false;
        targetFolder.folders = [];
        targetFolder.files = [];

        const parentFolder = findFolderByPrefix(state.bucketTree, getParentPrefix(targetFolder.prefix));
        if (parentFolder) {
          parentFolder.isLoading = false;
        }
      })
      .addCase(renameFolderById.rejected, (state, action) => {
        const { folderId } = action.meta.arg;
        const targetFolder = findFolderById(state.bucketTree, folderId);

        if (!targetFolder) return;

        targetFolder.isLoading = false;
        targetFolder.isLoaded = false;
        targetFolder.folders = [];
        targetFolder.files = [];

        const parentFolder = findFolderByPrefix(state.bucketTree, getParentPrefix(targetFolder.prefix));
        if (parentFolder) {
          parentFolder.isLoading = false;
        }
      })
      .addCase(renameFolderByPrefix.pending, (state, action) => {
        const { prefix } = action.meta.arg;
        const targetFolder = findFolderByPrefix(state.bucketTree, prefix);

        if (!targetFolder) return;

        targetFolder.isLoading = true;

        const parentFolder = findFolderByPrefix(state.bucketTree, getParentPrefix(targetFolder.prefix));
        if (parentFolder) {
          parentFolder.isLoading = true;
        }
      })
      .addCase(renameFolderByPrefix.fulfilled, (state, action) => {
        const { id: folderId, name: newFolderName, prefix: newFolderPrefix } = action.payload;
        const targetFolder = findFolderById(state.bucketTree, folderId);

        if (!targetFolder) return;

        targetFolder.name = newFolderName;
        targetFolder.prefix = newFolderPrefix;
        targetFolder.isLoading = false;
        targetFolder.isLoaded = false;
        targetFolder.folders = [];
        targetFolder.files = [];

        const parentFolder = findFolderByPrefix(state.bucketTree, getParentPrefix(targetFolder.prefix));
        if (parentFolder) {
          parentFolder.isLoading = false;
        }
      })
      .addCase(renameFolderByPrefix.rejected, (state, action) => {
        const { prefix } = action.meta.arg;
        const targetFolder = findFolderByPrefix(state.bucketTree, prefix);

        if (!targetFolder) return;

        targetFolder.isLoading = false;
        targetFolder.isLoaded = false;
        targetFolder.folders = [];
        targetFolder.files = [];

        const parentFolder = findFolderByPrefix(state.bucketTree, getParentPrefix(targetFolder.prefix));
        if (parentFolder) {
          parentFolder.isLoading = false;
        }
      })

      /* File */
      .addCase(createBucketFile, (state, action) => {
        const file: BucketFile = { ...action.payload, type: TreeTypes.file };
        const targetFolderPrefix = getParentPrefix(file.prefix);

        recursiveCreateFolder(targetFolderPrefix.split("/").filter(Boolean), state.bucketTree.folders);

        const targetFolder = findFolderByPrefix(state.bucketTree, targetFolderPrefix);
        if (!targetFolder) return;

        if (targetFolder.files.some(f => f.id === file.id)) {
          targetFolder.files = targetFolder.files.filter(f => f.id !== file.id);
        }

        targetFolder.files.push(file);
        targetFolder.files.sort((a, b) => sortFiles(a, b, state.orderBy, state.order));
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
        state.search.results.allObjectCount = response.allObjectCount;
        state.search.params = params;
        state.search.results.isLoading = false;
        state.search.results.isLoaded = true;
        state.search.isOpenFilter = false;
      })
      .addCase(searchBucketObjects.rejected, (state) => {
        state.search.results.isLoading = false;
        state.search.results.isLoaded = false;
        state.search.isOpenFilter = false;
      })

      /* Errors */
      .addCase(setErrorMessage, (state, action) => {
        state.error = action.payload;
      })
      .addCase(clearErrorMessage, (state) => {
        state.error = initialBucketObjectsState.error;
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
  getSelectedToDelete,
  getHasFilter,
} = bucketObjectsSlice.selectors as SliceSelectors<RootState>;