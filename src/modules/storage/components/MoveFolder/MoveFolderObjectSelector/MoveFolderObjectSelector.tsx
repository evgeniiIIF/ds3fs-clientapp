import React, { useCallback, useEffect, useState } from "react";
import { BucketObjectsTreeNode } from "@storage/components/BucketObjectsTreeControl";
import { BucketContainer } from "@storage/models";
import { bucketObjectsLoaderService } from "@storage/services";
import "./MoveFolderObjectSelector.scss";
import { getNormalizedFolders } from "@storage/slices/bucketObjects/bucketObjects-helpers";
import { mergeTreeItems } from "@storage/slices/bucketObjects/bucketObjects-helpers";
import { findFolderByPrefix } from "@storage/slices/bucketObjects/bucketObjects-helpers";
import { BucketFolder } from "@storage/slices/bucketObjects/bucketObjects-types";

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
    bucketTree.name = bucketName;
    bucketTree.isOpen = true;
    setSelectedFolder(bucketTree);
    onFolderSelect(bucketTree.prefix);

    (async () => {
      await loadBucketObjects("");
    })();
  }, [loadBucketObjects]);
  //}, [loadBucketObjects, bucketName, bucketTree, onFolderSelect]);

  const folderClick = async (folder: BucketFolder) => {
    setSelectedFolder(folder);
    onFolderSelect(folder.prefix);
    folder.isLoading = true;
    await loadBucketObjects(folder.prefix);

    folder.isLoading = false;
    folder.isOpen = true;
  };

  return (
    <div className="bucket-objects-tree__items js-scroll-container">
      <BucketObjectsTreeNode
        selectedFolder={selectedFolder}
        onOpen={folderClick}
        folder={bucketTree}
        isBucket={true}
      ></BucketObjectsTreeNode>
    </div>
  );
};