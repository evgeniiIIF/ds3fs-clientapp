import React, { useCallback, useEffect, useState } from "react";
import { BucketObjectsTreeNode } from "@storage/components/BucketObjectsTreeControl";
import { BucketContainer } from "@storage/models";
import { bucketObjectsLoaderService } from "@storage/services";
import "./MoveFolderObjectSelector.scss";
import { BucketFolder, findFolderByPrefix, getNormalizedFolders, mergeTreeItems } from "@storage/slices/bucketObjects/bucketObjects-slice";

interface MoveFolderObjectSelectorProps {
  bucketName: string;
  moveFolderPrefix: string;
  onFolderSelect(folderPrefix: string): void;
}

const createDefaultTree = (): BucketFolder => ({
  id: "",
  folders: [],
  files: [],
  name: "",
  prefix: ""
});

export const MoveFolderObjectSelector: React.FC<MoveFolderObjectSelectorProps> = ({
  bucketName,
  onFolderSelect
}) => {
  const [bucketTree, setBucketTree] = useState<BucketFolder>(createDefaultTree());
  const [selectedFolder, setSelectedFolder] = useState<BucketFolder | null>(null);

  const updateObjects = (prefix: string, container: BucketContainer) => {
    const folders = getNormalizedFolders(container.folders);
    setBucketTree((prev: BucketFolder) => {
      const treeFolder = findFolderByPrefix(prev, prefix);
      if (treeFolder) {
        treeFolder.folders = [
          ...mergeTreeItems<BucketFolder>(treeFolder.folders, folders),
        ];

        treeFolder.isLoaded = true;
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