import { BucketTreeFolder } from "./bucketTree.model";

export interface IBucketFolderViewModel {
  name: string;
  prefix: string;
}

export function createFolderByPrefix(prefix: string): IBucketFolderViewModel {
  const parts = prefix.substring(0, prefix.length - 1).split("/");
  const name = parts.length ? parts[parts.length - 1] : "";
  return {
    name,
    prefix
  };
}

export function createEmptyTreeFolderByPrefix(prefix: string): BucketTreeFolder {
  const folder = createFolderByPrefix(prefix);
  return {
    ...folder,
    id: "",
    files: [],
    folders: [],
  };
}

export function createFoldersArrayByPrefix(prefix: string): IBucketFolderViewModel[] {
  const result: IBucketFolderViewModel[] = [];
  if (prefix) {
    let currPrefix = prefix;
    let currFolder = createFolderByPrefix(currPrefix);
    result.push(currFolder);
    while (currPrefix) {
      currPrefix = getParentPrefix(currPrefix);
      currFolder = createFolderByPrefix(currPrefix);
      if (currFolder && currFolder.prefix) {
        result.unshift(currFolder);
      }
    }
  }
  return result;
}

function getParentPrefix(prefix: string): string {
  const index = prefix.substring(0, prefix.length - 1).lastIndexOf("/");
  if (index === -1) {
    return "";
  }
  return prefix.substring(0, index + 1);
}