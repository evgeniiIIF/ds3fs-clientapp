import { compareValues, SortDirection } from "@storage/helper/comparison.helper";
import { BucketFileModel, BucketFolderModel } from "./bucketObject.model";

export interface IBucketObjectsSource {
  folders: BucketTreeFolder[];
  files: BucketTreeFile[];
}
export interface BucketTreeFolder extends IBucketObjectsSource {
  id: string
  name: string;
  prefix: string;
}

export type BucketTree = BucketTreeFolder;

export interface BucketTreeFile {
  name: string;
  prefix: string;
  etag: string;
  size: number;
  format: string;
  lastModifiedDate: Date;
}

export function createBucketTreeFolder(
  item: BucketFolderModel
): BucketTreeFolder {
  return {
    id: item.id,
    name: item.name,
    prefix: item.prefix,
    files: [],
    folders: [],
  };
}

export function createBucketTreeFile(item: BucketFileModel): BucketTreeFile {
  return {
    ...item,
  };
}

export function mergeFolders(
  currentFolders: BucketTreeFolder[],
  newFolders: BucketTreeFolder[]
) {
  const result = (newFolders ?? []).map((t) => {
    const exist = (currentFolders ?? []).find((f) => f.prefix === t.prefix);
    return exist ? exist : t;
  });
  return result;
}

export function addFolderWithSort(
  folders: BucketTreeFolder[],
  newFolder: BucketTreeFolder
) {
  const sortedArray = [...folders, newFolder].sort((a, b) => compareValues(a.name, b.name, SortDirection.Asc));
  return sortedArray;
}

export function findParentFolder(
  tree: BucketTreeFolder,
  folderPrefix: string
): BucketTreeFolder | null {
  if (!folderPrefix) {
    return null;
  }

  const folders = tree.folders ?? [];
  const exist = folders.find((t) => t.prefix === folderPrefix);
  if (exist) {
    return tree;
  }

  for (let i = 0; i < folders.length; i++) {
    const parent = findParentFolder(folders[i], folderPrefix);
    if (parent) {
      return parent;
    }
  }

  return null;
}

export function findFileTreePlacement(rootFolder: BucketTreeFolder, fileFolderPrefix: string) : BucketTreeFolder | null {
  if (!fileFolderPrefix) {
    return rootFolder;
  } else {
    return findTreeFolder(rootFolder, fileFolderPrefix);
  }
}

export function findTreeFolder(tree: BucketTreeFolder, folderPrefix: string): BucketTreeFolder | null {
  if (!folderPrefix) {
    return tree;
  }
  
  const folders = tree.folders ?? [];
  const exist = folders.find((t) => t.prefix === folderPrefix);
  if (exist) {
    return exist;
  }

  for (let i = 0; i < folders.length; i++) {
    const folder = findTreeFolder(folders[i], folderPrefix);
    if (folder) {
      return folder;
    }
  }

  return null;
}

export function getFolderNameFromPrefix(prefix: string) {
  const parts = prefix.split("/");
  if (parts[parts.length - 1] === "") {
    return parts[parts.length - 2];
  } else {
    return parts[parts.length - 1];
  }
}
