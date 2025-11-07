import { SortDirection, compareValues, comparePrefixes } from "@storage/helper/comparison.helper";
import { BucketFileModel, BucketFolderModel } from "@storage/models";
import { joinPaths } from "@share/helpers";
import { BucketFile, BucketFolder, OrderBy, TreeItem, TreeTypes } from "./bucketObjects-types";

/* Вспомогательная функция для поиска папки по префиксу */
export const findFolderByPrefix = (folder: BucketFolder, prefix: string): BucketFolder | null => {
  if (!prefix || prefix === "/") return folder;

  const pathParts = prefix.split("/").filter(Boolean);
  let currentItems = { ...folder };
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

export const findParentFolderByPrefix = (folder: BucketFolder, prefix: string) => {
  const parentPrefix = getParentPrefix(prefix);
  return findFolderByPrefix(folder, parentPrefix);
};

export const findFolderById = (folder: BucketFolder, targetId: string): BucketFolder | null => {
  if (folder.id === targetId) {
    return folder;
  }

  for (const childFolder of folder.folders) {
    const found = findFolderById(childFolder, targetId);
    if (found) {
      return found;
    }
  }

  return null;
};

export const findFolderByParam = (folder: BucketFolder, searchValue?: string, searchKey?: "id" | "prefix") => {
  if (!searchValue) return null;
  
  switch (searchKey) {
    case "id": return findFolderById(folder, searchValue);
    case "prefix": return findFolderByPrefix(folder, searchValue);
    default: return null;
  }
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

export const sortFiles = (a: BucketFile, b: BucketFile, orderBy: OrderBy, order: SortDirection) => {
  switch (orderBy) {
    case OrderBy.name:
      return compareValues(a.name, b.name, order);
    case OrderBy.date:
      return compareValues(a.lastModifiedDate, b.lastModifiedDate, order);
    case OrderBy.size:
      return compareValues(a.size, b.size, order);
    case OrderBy.prefix:
      return comparePrefixes(a.prefix, b.prefix, order);
    default:
      return 0;
  }
};

export const sortFolders = (a: BucketFolder, b: BucketFolder, orderBy: OrderBy, order: SortDirection) => {
  switch (orderBy) {
    case OrderBy.name:
      return compareValues(a.name, b.name, order);
    case OrderBy.prefix:
      return comparePrefixes(a.prefix, b.prefix, order);
    default:
      return 0;
  }
};

export const deleteFromTree = (root: BucketFolder, targetPrefix: string): void => {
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
  (files ?? [])
    .map(file => ({
      ...file,
      type: TreeTypes.file
    }))
    .sort((a, b) => sortFiles(a, b, OrderBy.name, SortDirection.Asc)) ?? []
);

export const getNormalizedFolders = (folders: BucketFolderModel[]): BucketFolder[] => (
  (folders ?? [])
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

export const getParentPrefix = (prefix: string, isRootLastSlash = true): string => {
  const folderNames = prefix.split("/").filter(Boolean);
  const pathNames = folderNames.slice(0, folderNames.length - 1);
  const path = joinPaths(pathNames, true);

  if (pathNames.length === 0 && !isRootLastSlash) {
    return path;
  }

  return `${path}/`;
};

export const recursiveCreateFolder = (
  parts: string[],
  currentFolders: BucketFolder[],
  currentPrefix: string = "",
  orderBy: OrderBy = OrderBy.name,
  sortDirection: SortDirection = SortDirection.Asc,
) => {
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
    currentFolders = currentFolders.sort((a, b) => sortFolders(a, b, orderBy, sortDirection));
  }

  folder.folders = recursiveCreateFolder(remainingParts, folder.folders, newPrefix);

  return currentFolders;
};

