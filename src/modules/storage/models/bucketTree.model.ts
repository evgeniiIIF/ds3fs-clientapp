import { BucketFileModel, BucketFolderModel } from "./bucketObject.model";


export interface BucketTreeFolder {
  name: string;
  prefix: string;
  folders: BucketTreeFolder[];
  files: BucketTreeFile[];    
}

export interface BucketTree extends BucketTreeFolder {
}

export interface BucketTreeFile {  
  name: string;
  prefix: string;
  etag: string;
  size: number;
  format: string;
  lastModifiedDateTime: string;
}

export function createBucketTreeFolder(item: BucketFolderModel): BucketTreeFolder {
  return {
    name: item.name,
    prefix: item.prefix,
    files: [],
    folders: []
  }
}

export function createBucketTreeFile(item: BucketFileModel): BucketTreeFile {
  return {
    ...item
  }
}

export function mergeFolders(currentFolders: BucketTreeFolder[], newFolders: BucketTreeFolder[]) {
  const result = (newFolders ?? []).map(t => {
    const exist = (currentFolders ?? []).find(f => f.prefix === t.prefix);
    return exist ? exist : t;
  });
  return result;
}

export function findParentFolder(tree: BucketTreeFolder, folderPrefix: string): BucketTreeFolder | null {
  if (!folderPrefix) {
    return null;
  }

  const folders = (tree.folders ?? []);
  const exist = folders.find(t => t.prefix === folderPrefix);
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