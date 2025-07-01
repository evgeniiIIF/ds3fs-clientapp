import React, { useCallback, useEffect, useState } from "react";
import { BucketObjectsTreeNode } from "@storage/components/BucketObjectsTreeControl";
import {
  BucketContainer,
  BucketFolderModel,
  createBucketTreeFolder,
  findTreeFolder,
  mergeFolders
} from "@storage/models";
import { bucketObjectsLoaderService } from "@storage/services";
import "./MoveFolderObjectSelector.scss";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-slice";

interface MoveFolderObjectSelectorProps {
  bucketName: string;
  moveFolderPrefix: string;
  onFolderSelect(folderPrefix: string): void;
}

const defaultTree: BucketFolder = {
  id: "",
  folders: [],
  files: [],
  name: "",
  prefix: ""
};

export const MoveFolderObjectSelector: React.FC<MoveFolderObjectSelectorProps> = ({
  bucketName,
  onFolderSelect
}) => {
  const [bucketTree, setBucketTree] = useState<BucketFolder>(defaultTree);
  const [selectedFolder, setSelectedFolder] = useState<BucketFolder | null>(null);

  const updateObjects = (prefix: string, container: BucketContainer) => {
    const folders = container.folders.map(t => createBucketTreeFolder(t as BucketFolderModel));
    setBucketTree((prev: BucketFolder) => {
      const treeFolder = findTreeFolder(prev, prefix);
      if (treeFolder) {
        treeFolder.folders = [
          ...mergeFolders(treeFolder.folders, folders),
        ];
      }
      return { ...prev };
    });
  };

  const loadBucketObjects = useCallback(async (prefix: string) => {
    try {
      const container = await bucketObjectsLoaderService.listObjects(bucketName, prefix);
      updateObjects(prefix, container);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Error in list objects", err);
    } finally {
      //
    }
  }, [bucketName]);

  useEffect(() => {
    (async () => {
      await loadBucketObjects("");
    })();
  }, [loadBucketObjects]);

  const folderClick = async (folder: BucketFolder) => {
    setSelectedFolder(folder);
    onFolderSelect(folder.prefix);
    folder.isLoading = true;
    await loadBucketObjects(folder.prefix);

    folder.isLoading = false;
    folder.isOpen = true;
  };

  const folders = bucketTree.folders;

  return (
    <div className="bucket-objects-tree__items js-scroll-container">
      {folders.map((t, i) => {
        return (
          <div key={i} className="bucket-objects-tree__item">
            <BucketObjectsTreeNode
              selectedFolder={selectedFolder}
              onOpen={folderClick}
              folder={t}
            ></BucketObjectsTreeNode>
          </div>
        );
      })}
    </div>
  );
};